package main

import (
	"context"
	"fmt"
	"strings"
	"time"

	"app/services"
	"github.com/nats-io/nats.go/jetstream"
)

func (l logger) handleAdminEvent(ctx context.Context, c config, msg jetstream.Msg, keycloak *services.KeycloakAdmin) error {
	event := parseBody(textBody(msg))
	fields, ok := event.(map[string]any)
	if !ok {
		return l.logEvent(ctx, c, msg)
	}
	operation, _ := fields["operationType"].(string)
	resourceType, _ := fields["resourceType"].(string)
	resourcePath, _ := fields["resourcePath"].(string)
	if operation == "CREATE" && resourceType == "USER" {
		id := strings.TrimPrefix(resourcePath, "users/")
		if id == "" || id == resourcePath || strings.Contains(id, "/") {
			return fmt.Errorf("invalid Keycloak user resource path %q", resourcePath)
		}
		queryCtx, cancel := context.WithTimeout(ctx, 10*time.Second)
		err := keycloak.ProxyCreatedUserEmail(queryCtx, id, c.userHashSecret, c.proxyEmailDomain)
		cancel()
		if err != nil {
			return err
		}
	}
	return l.logEvent(ctx, c, msg)
}
