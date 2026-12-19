package bootstrap_test

import (
	"testing"
	"time"

	"go.laravel.com/config"
	"go.laravel.com/laraveltest"

	"app/bootstrap"
)

func TestSessionDefaultsWhenEnvAbsent(t *testing.T) {
	client := laraveltest.New(t, bootstrap.Options(), laraveltest.Env(map[string]string{
		"DATABASE_URL":            "sqlite::memory:",
		"DB_CONNECTION":           "sqlite",
		"SESSION_DRIVER":          "memory",
		"SESSION_LIFETIME":        "",
		"SESSION_EXPIRE_ON_CLOSE": "",
	}))
	cfg := config.From(client.Context())
	if cfg.Session.Lifetime != 15*time.Minute {
		t.Fatalf("Session.Lifetime = %s, want 15m", cfg.Session.Lifetime)
	}
	if !cfg.Session.ExpireOnClose {
		t.Fatal("Session.ExpireOnClose = false, want true")
	}
}

func TestSessionEnvOverridesDefaults(t *testing.T) {
	client := laraveltest.New(t, bootstrap.Options(), laraveltest.Env(map[string]string{
		"DATABASE_URL":            "sqlite::memory:",
		"DB_CONNECTION":           "sqlite",
		"SESSION_DRIVER":          "memory",
		"SESSION_LIFETIME":        "30",
		"SESSION_EXPIRE_ON_CLOSE": "false",
	}))
	cfg := config.From(client.Context())
	if cfg.Session.Lifetime != 30*time.Minute {
		t.Fatalf("Session.Lifetime = %s, want 30m", cfg.Session.Lifetime)
	}
	if cfg.Session.ExpireOnClose {
		t.Fatal("Session.ExpireOnClose = true, want false")
	}
}
