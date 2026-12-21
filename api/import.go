package main

import (
	"context"
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"hash/fnv"
	"os"
	"regexp"
	"strconv"
	"strings"
	"unicode"

	"github.com/jackc/pgx/v5/pgxpool"
)

type Article struct {
	Title  string `json:"title"`
	Outlet string `json:"outlet"`
	URL    string `json:"url"`
	Date   string `json:"date"`
}

type Snapshot struct {
	Economy       map[string]struct{ Values map[string]map[string]float64 }
	World, Policy []Article
	Watch         map[string][]Article
}

// Feature hashing compares shared words, without sending text to an external model.
func vector(text string) string {
	var counts [256]int
	for _, word := range strings.FieldsFunc(strings.ToLower(text), func(r rune) bool { return !unicode.IsLetter(r) && !unicode.IsDigit(r) }) {
		h := fnv.New32a()
		h.Write([]byte(word))
		counts[h.Sum32()%256]++
	}
	b, _ := json.Marshal(counts)
	return string(b)
}

var safeLink = regexp.MustCompile(`^https://news\.google\.com/rss/articles/[A-Za-z0-9_?=&%-]{10,}$`)

func ingest(ctx context.Context, pool *pgxpool.Pool, path string) error {
	body, err := os.ReadFile(path)
	if err != nil {
		return err
	}
	var snapshot Snapshot
	if err = json.Unmarshal(body, &snapshot); err != nil {
		return err
	}
	tx, err := pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	for code, metric := range snapshot.Economy {
		for country, years := range metric.Values {
			for year, value := range years {
				y, err := strconv.Atoi(year)
				if err != nil || y < 2000 || y > 2200 {
					return fmt.Errorf("invalid year")
				}
				_, err = tx.Exec(ctx, `INSERT INTO observation VALUES (make_timestamptz($1,1,1,0,0,0,'UTC'),$2,$3,$4)
 ON CONFLICT(period,country,indicator) DO UPDATE SET value=excluded.value`, y, country, code, value)
				if err != nil {
					return err
				}
			}
		}
	}
	for _, group := range snapshot.Watch {
		snapshot.Policy = append(snapshot.Policy, group...)
	}
	for section, articles := range map[string][]Article{"world": snapshot.World, "policy": snapshot.Policy} {
		for _, a := range articles {
			if len(a.URL) > 2537 || !safeLink.MatchString(a.URL) {
				return fmt.Errorf("invalid article URL")
			}
			id := fmt.Sprintf("%x", sha256.Sum256([]byte(a.URL)))
			_, err = tx.Exec(ctx, `INSERT INTO headline VALUES($1,$2::text::timestamptz,$3,$4,$5,$6,$7::text::vector)
 ON CONFLICT(id) DO NOTHING`, id, a.Date, section, a.Title, a.Outlet, a.URL, vector(a.Title))
			if err != nil {
				return err
			}
		}
	}
	return tx.Commit(ctx)
}
