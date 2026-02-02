package models

import (
	"time"
	"gorm.io/gorm"
)

type AssetType string

const (
	AssetTypeCash       AssetType = "cash"
	AssetTypeStock      AssetType = "stock"
	AssetTypeFund       AssetType = "fund"
	AssetTypeBond       AssetType = "bond"
	AssetTypeOption     AssetType = "option"
	AssetTypeCrypto     AssetType = "crypto"
	AssetTypeRealEstate AssetType = "real_estate"
	AssetTypeOther      AssetType = "other"
)

type Asset struct {
	ID        uint           `gorm:"primaryKey" json:"id"`
	UserID    uint           `gorm:"not null;index" json:"user_id"`
	Name      string         `gorm:"size:100;not null" json:"name"`
	Type      AssetType      `gorm:"size:20;not null;index" json:"type"`
	Amount    float64        `gorm:"type:decimal(15,2);not null" json:"amount"`
	Currency  string         `gorm:"size:3;default:'CNY'" json:"currency"`
	AccountID *uint          `gorm:"index" json:"account_id,omitempty"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
	
	// 关联
	Account *Account `json:"account,omitempty"`
}

type AssetInput struct {
	Name      string    `json:"name" binding:"required,max=100"`
	Type      AssetType `json:"type" binding:"required,oneof=cash stock fund bond option crypto real_estate other"`
	Amount    float64   `json:"amount" binding:"required,gt=0"`
	Currency  string    `json:"currency" binding:"required,len=3"`
	AccountID *uint     `json:"account_id,omitempty"`
}

type AssetSummary struct {
	Type       AssetType `json:"type"`
	Amount     float64   `json:"amount"`
	Percentage float64   `json:"percentage"`
	Count      int       `json:"count"`
}
