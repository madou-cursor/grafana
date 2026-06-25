package api

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/grafana/grafana/pkg/services/org"
	"github.com/grafana/grafana/pkg/services/search"
	"github.com/grafana/grafana/pkg/services/search/model"
	"github.com/grafana/grafana/pkg/services/user"
	"github.com/grafana/grafana/pkg/web/webtest"
)

type errMockSearchService struct {
	err error
}

func (m *errMockSearchService) SearchHandler(_ context.Context, _ *search.Query) (model.HitList, error) {
	return nil, m.err
}

func (m *errMockSearchService) SortOptions() []model.SortOption { return nil }

func TestAPIEndpoint_Search_ErrorPaths(t *testing.T) {
	searchErr := errors.New("search failed")

	tests := []struct {
		name           string
		url            string
		signedInUser   *user.SignedInUser
		searchService  search.Service
		expectedStatus int
		expectedMsg    string
	}{
		{
			name: "returns unauthorized when deleted is requested by non-admin",
			url:  "/api/search/?deleted=true",
			signedInUser: &user.SignedInUser{
				OrgID:   1,
				OrgRole: org.RoleViewer,
			},
			searchService:  &mockSearchService{},
			expectedStatus: http.StatusUnauthorized,
			expectedMsg:    "Unauthorized",
		},
		{
			name: "returns unprocessable entity when limit exceeds maximum",
			url:  "/api/search/?limit=5001",
			signedInUser: &user.SignedInUser{
				OrgID:   1,
				OrgRole: org.RoleViewer,
			},
			searchService:  &mockSearchService{},
			expectedStatus: http.StatusUnprocessableEntity,
			expectedMsg:    "Limit is above maximum allowed (5000), use page parameter to access hits beyond limit",
		},
		{
			name: "returns bad request when both dashboard IDs and UIDs are provided",
			url:  "/api/search/?dashboardIds=1&dashboardUIDs=abc",
			signedInUser: &user.SignedInUser{
				OrgID:   1,
				OrgRole: org.RoleViewer,
			},
			searchService:  &mockSearchService{},
			expectedStatus: http.StatusBadRequest,
			expectedMsg:    "search supports UIDs or IDs, not both",
		},
		{
			name: "returns bad request when both folder IDs and UIDs are provided",
			url:  "/api/search/?folderIds=1&folderUIDs=abc",
			signedInUser: &user.SignedInUser{
				OrgID:   1,
				OrgRole: org.RoleViewer,
			},
			searchService:  &mockSearchService{},
			expectedStatus: http.StatusBadRequest,
			expectedMsg:    "search supports UIDs or IDs, not both",
		},
		{
			name: "returns internal server error when search service fails",
			url:  "/api/search/",
			signedInUser: &user.SignedInUser{
				OrgID:   1,
				OrgRole: org.RoleViewer,
			},
			searchService:  &errMockSearchService{err: searchErr},
			expectedStatus: http.StatusInternalServerError,
			expectedMsg:    "Search failed",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			server := SetupAPITestServer(t, func(hs *HTTPServer) {
				hs.SearchService = tt.searchService
			})

			req := server.NewGetRequest(tt.url)
			webtest.RequestWithSignedInUser(req, tt.signedInUser)

			res, err := server.Send(req)
			require.NoError(t, err)
			defer func() { require.NoError(t, res.Body.Close()) }()

			assert.Equal(t, tt.expectedStatus, res.StatusCode)

			var body map[string]any
			require.NoError(t, json.NewDecoder(res.Body).Decode(&body))
			assert.Equal(t, tt.expectedMsg, body["message"])
		})
	}
}
