package main

import (
	"net/http/httptest"
	"testing"
)

func TestInvalidInput(t *testing.T) {
	for _, path := range []string{"/v1/search?q=!!!", "/v1/series?code=x%27", "/v1/search"} {
		w := httptest.NewRecorder()
		routes(nil).ServeHTTP(w, httptest.NewRequest("GET", path, nil))
		if w.Code != 400 {
			t.Fatal(w.Code)
		}
	}
}
func TestTokens(t *testing.T) {
	if vector("Pajak RI") != vector("ri, pajak!") || vector("pajak") == vector("harga") {
		t.Fatal("token mismatch")
	}
}
