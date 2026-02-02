package models

import (
	"time"
	"gorm.io/gorm"
)

type AccountType string

const (
	AccountTypeBank           AccountType = "bank"
	AccountTypeSecurities     AccountType = "securities"
	AccountTypeCryptoExchange AccountType = "crypto_exchange"
	AccountTypeOther          AccountType = "other"
)

type Account struct {
	ID          uint           `gorm:"primaryKey" json:"id"`
	UserID      uint           `gorm:"not null;index" json:"user_id"`
	Name        string         `gorm:"size:100;not null" json:"name"`
	Type        AccountType    `gorm:"size:20;not null" json:"type"`
	Institution string         `gorm:"size:100" json:"institution,omitempty"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
	
	// 关联
	Assets []Asset `json:"assets,omitempty"`
}

type AccountInput struct {
	Name        string      `json:"name" binding:"required,max=100"`
	Type        AccountType `json:"type" binding:"required,oneof=bank securities crypto_exchange other"`
	Institution string      `json:"institution,omitempty,max=100"`
}

type AccountWithAssets struct {
	Account
	TotalAmount float64 `json:"total_amount"`
	AssetCount  int     `json:"asset_count"`
}
