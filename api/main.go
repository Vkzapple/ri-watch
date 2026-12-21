package main

import (
	"context"
	"encoding/json"
	"log"
	"net/http"
	"os"
	"regexp"
	"strings"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

var validCode = regexp.MustCompile(`^[A-Z0-9.]{3,40}$`)
var validQuery = regexp.MustCompile(`[\pL\pN]`)

func routes(pool *pgxpool.Pool) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
		if err := pool.Ping(r.Context()); err != nil {
			http.Error(w, "unavailable", 503)
			return
		}
		w.WriteHeader(204)
	})
	mux.HandleFunc("GET /v1/series", func(w http.ResponseWriter, r *http.Request) {
		code := r.URL.Query().Get("code")
		if !validCode.MatchString(code) {
			http.Error(w, "invalid code", 400)
			return
		}
		respond(w, r, pool, `SELECT coalesce(json_agg(t),'[]') FROM (
 SELECT country,extract(year from period at time zone 'UTC') as year,value FROM observation
 WHERE indicator=$1 ORDER BY country,period LIMIT 1500) t`, code)
	})
	mux.HandleFunc("GET /v1/search", func(w http.ResponseWriter, r *http.Request) {
		q := strings.TrimSpace(r.URL.Query().Get("q"))
		if len(q) > 160 || !validQuery.MatchString(q) {
			http.Error(w, "invalid query", 400)
			return
		}
		respond(w, r, pool, `SELECT coalesce(json_agg(t),'[]') FROM (
 SELECT section,title,outlet,url,published AS date FROM headline
 WHERE features <=> $1::text::vector < 1
 ORDER BY features <=> $1::text::vector, published DESC LIMIT 20) t`, vector(q))
	})
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), 4*time.Second)
		defer cancel()
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'")
		mux.ServeHTTP(w, r.WithContext(ctx))
	})
}

func respond(w http.ResponseWriter, r *http.Request, pool *pgxpool.Pool, sql string, param string) {
	var body json.RawMessage
	if err := pool.QueryRow(r.Context(), sql, param).Scan(&body); err != nil {
		http.Error(w, "unavailable", 503)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.Write(body)
}

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 90*time.Second)
	defer cancel()
	cfg, err := pgxpool.ParseConfig("")
	if err != nil {
		log.Fatal("invalid database config")
	}
	cfg.MaxConns = 6
	pool, err := pgxpool.NewWithConfig(ctx, cfg)
	if err != nil {
		log.Fatal("cannot create pool")
	}
	defer pool.Close()
	if len(os.Args) == 2 {
		if err = ingest(ctx, pool, os.Args[1]); err != nil {
			log.Fatal(err)
		}
		return
	}
	server := http.Server{Addr: ":8080", Handler: routes(pool), ReadHeaderTimeout: 3 * time.Second, ReadTimeout: 5 * time.Second, WriteTimeout: 8 * time.Second, IdleTimeout: 30 * time.Second, MaxHeaderBytes: 16384}
	log.Fatal(server.ListenAndServe())
}
