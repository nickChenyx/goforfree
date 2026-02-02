package models

import (
	"time"
)

type NetWorthHistory struct {
	ID              uint      `gorm:"primaryKey" json:"id"`
	UserID          uint      `gorm:"not null;index:idx_user_date,unique" json:"user_id"`
	Date            time.Time `gorm:"not null;index:idx_user_date,unique" json:"date"`
	TotalAssets     float64   `gorm:"type:decimal(15,2);not null" json:"total_assets"`
	TotalLiabilities float64  `gorm:"type:decimal(15,2);not null" json:"total_liabilities"`
	NetWorth        float64   `gorm:"type:decimal(15,2);not null" json:"net_worth"`
	CreatedAt       time.Time `json:"created_at"`
}

type NetWorthResponse struct {
	TotalAssets      float64 `json:"total_assets"`
	TotalLiabilities float64 `json:"total_liabilities"`
	NetWorth         float64 `json:"net_worth"`
	AssetChange      float64 `json:"asset_change"`
	LiabilityChange  float64 `json:"liability_change"`
	NetWorthChange   float64 `json:"net_worth_change"`
	Currency         string  `json:"currency"`
}

type DashboardData struct {
	TotalAssets      float64           `json:"total_assets"`
	TotalLiabilities float64           `json:"total_liabilities"`
	NetWorth         float64           `json:"net_worth"`
	AssetChange      float64           `json:"asset_change"`
	LiabilityChange  float64           `json:"liability_change"`
	NetWorthChange   float64           `json:"net_worth_change"`
	Currency         string            `json:"currency"`
	RecentHistory    []NetWorthHistory `json:"recent_history,omitempty"`
}
