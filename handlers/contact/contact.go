package contact

import (
	"fmt"
	"strings"

	"app/models"
	"app/services"

	"go.laravel.com/inertia"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"
)

const signatureWarningReason = "I saw the unexpected Janus security signature identicon shown on the Security Signature page."

type messageInput struct {
	Reason string `json:"reason"`
}

func (f *messageInput) Rules() validation.Rules {
	return validation.For(f, rule.Field(&f.Reason, rule.Required, rule.Max(1200)))
}

func Index(r *web.Request) *web.Response {
	user := models.CurrentUser(r)
	contactEmail := user.Email
	if user.PlainEmail != nil && strings.TrimSpace(*user.PlainEmail) != "" {
		contactEmail = *user.PlainEmail
	}
	return inertia.Render("Contact", inertia.Props{
		"reason":         signatureWarningReason,
		"identity":       inertia.Props{"name": user.Name, "email": contactEmail, "signatureHash": user.Hash},
		"contactEnabled": services.From(r).Contact.Configured(),
	})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[messageInput]()
	if err != nil {
		return web.Fail(err)
	}
	contact := services.From(r).Contact
	if !contact.Configured() {
		return web.Back().With("error", "Contact submissions are not available yet.")
	}
	user := models.CurrentUser(r)
	email := user.Email
	if user.PlainEmail != nil && strings.TrimSpace(*user.PlainEmail) != "" {
		email = *user.PlainEmail
	}
	hash := ""
	if user.Hash != nil {
		hash = *user.Hash
	}
	message := fmt.Sprintf("Janus security signature report\nReason: %s\nName: %s\nEmail: %s\nSignature hash: %s", strings.TrimSpace(form.Reason), user.Name, email, hash)
	if err := contact.Send(r, message); err != nil {
		return web.Back().With("error", "We could not send your message. Please try again later.")
	}
	return web.Redirect("/contact/signature").With("status", "Your message has been sent.")
}
