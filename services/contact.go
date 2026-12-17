package services

import (
	"context"
	"strings"

	"go.laravel.com/httpclient"
)

type Contact struct {
	webhookURL string
}

func NewContact(webhookURL string) *Contact {
	return &Contact{webhookURL: strings.TrimSpace(webhookURL)}
}

func (c *Contact) Configured() bool {
	return c.webhookURL != ""
}

func (c *Contact) Send(ctx context.Context, message string) error {
	if !c.Configured() {
		return errUnavailable
	}
	response, err := httpclient.JSON(map[string]string{"content": message}).Post(ctx, c.webhookURL)
	if err != nil {
		return err
	}
	return response.EnsureSuccessful()
}
