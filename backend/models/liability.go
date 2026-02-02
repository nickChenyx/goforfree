package models

import (
	"time"
	"gorm.io/gorm"
)

type LiabilityType string

const (
	LiabilityTypeCreditCard LiabilityType = "credit_card"
	LiabilityTypeLoan       LiabilityType = "loan"
	LiabilityTypeMortgage   LiabilityType = "mortgage"
	LiabilityTypeOther      LiabilityType = "other"
)

type Liability struct {
	ID           uint           `gorm:"primaryKey" json:"id"`
	UserID       uint           `gorm:"not null;index" json:"user_id"`
	Name         string         `gorm:"size:100;not null" json:"name"`
	Type         LiabilityType  `gorm:"size:20;not null;index" json:"type"`
	Amount       float64        `gorm:"type:decimal(15,2);not null" json:"amount"`
	Currency     string         `gorm:"size:3;default:'CNY'" json:"currency"`
	InterestRate *float64       `gorm:"type:decimal(5,2)" json:"interest_rate,omitempty"`
	DueDate      *int           `json:"due_date,omitempty"` // 每月几号还款
	CreditLimit  *float64       `gorm:"type:decimal(15,2)" json:"credit_limit,omitempty"`
	CreatedAt    time.Time      `json:"created_at"`
	UpdatedAt    time.Time      `json:"updated_at"`
	DeletedAt    gorm.DeletedAt `gorm:"index" json:"-"`
}

type LiabilityInput struct {
	Name         string        `json:"name" binding:"required,max=100"`
	Type         LiabilityType `json:"type" binding:"required,oneof=credit_card loan mortgage other"`
	Amount       float64       `json:"amount" binding:"required,gte=0"`
	Currency     string        `json:"currency" binding:"required,len=3"`
	InterestRate *float64      `json:"interest_rate,omitempty"`
	DueDate      *int          `json:"due_date,omitempty" binding:"omitempty,gte=1,lte=31"`
	CreditLimit  *float64      `json:"credit_limit,omitempty"`
}
