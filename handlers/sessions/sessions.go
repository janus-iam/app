package sessions

import (
	"errors"

	"app/models"
	"app/services"

	"go.laravel.com/inertia"
	"go.laravel.com/web"
)

func Index(r *web.Request) *web.Response {
	user := models.CurrentUser(r)
	if user.KeycloakID == nil || *user.KeycloakID == "" {
		return web.Abort(403)
	}
	sessions, err := services.From(r).KeycloakAdmin.UserSessions(r, *user.KeycloakID)
	if err != nil {
		return web.Fail(err)
	}
	return inertia.Render("Sessions", inertia.Props{"sessions": sessions})
}

func Destroy(r *web.Request) *web.Response {
	user := models.CurrentUser(r)
	if user.KeycloakID == nil || *user.KeycloakID == "" {
		return web.Abort(403)
	}
	sessionID := r.PathValue("session")
	if sessionID == "" {
		return web.Abort(404)
	}
	if err := services.From(r).KeycloakAdmin.RevokeUserSession(r, *user.KeycloakID, sessionID); errors.Is(err, services.ErrKeycloakSessionNotFound) {
		return web.Abort(404)
	} else if err != nil {
		return web.Fail(err)
	}
	return web.Back().With("status", "Session révoquée")
}
