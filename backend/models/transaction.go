package models

import (
	"time"
	"gorm.io/gorm"
)

type TransactionType string

const (
	TransactionTypeIncome   TransactionType = "income"
	TransactionTypeExpense  TransactionType = "expense"
	TransactionTypeTransfer TransactionType = "transfer"
)

type ExpenseCategory string

const (
	ExpenseCategoryFood          ExpenseCategory = "food"
	ExpenseCategoryTransport     ExpenseCategory = "transport"
	ExpenseCategoryShopping      ExpenseCategory = "shopping"
	ExpenseCategoryEntertainment ExpenseCategory = "entertainment"
	ExpenseCategoryHousing       ExpenseCategory = "housing"
	ExpenseCategoryMedical       ExpenseCategory = "medical"
	ExpenseCategoryEducation     ExpenseCategory = "education"
	ExpenseCategoryOther         ExpenseCategory = "other"
)

type IncomeCategory string

const (
	IncomeCategorySalary     IncomeCategory = "salary"
	IncomeCategoryBonus      IncomeCategory = "bonus"
	IncomeCategoryInvestment IncomeCategory = "investment"
	IncomeCategoryOther      IncomeCategory = "other"
)

type Transaction struct {
	ID          uint            `gorm:"primaryKey" json:"id"`
	UserID      uint            `gorm:"not null;index" json:"user_id"`
	Type        TransactionType `gorm:"size:10;not null;index" json:"type"`
	Category    string          `gorm:"size:20;not null;index" json:"category"`
	Amount      float64         `gorm:"type:decimal(15,2);not null" json:"amount"`
	Currency    string          `gorm:"size:3;default:'CNY'" json:"currency"`
	Date        time.Time       `gorm:"not null;index" json:"date"`
	Description string          `gorm:"size:255" json:"description,omitempty"`
	AssetID     *uint           `json:"asset_id,omitempty"`
	CreatedAt   time.Time       `json:"created_at"`
	UpdatedAt   time.Time       `json:"updated_at"`
	DeletedAt   gorm.DeletedAt  `gorm:"index" json:"-"`
}

type TransactionInput struct {
	Type        TransactionType `json:"type" binding:"required,oneof=income expense transfer"`
	Category    string          `json:"category" binding:"required,max=20"`
	Amount      float64         `json:"amount" binding:"required,gt=0"`
	Currency    string          `json:"currency" binding:"required,len=3"`
	Date        time.Time       `json:"date" binding:"required"`
	Description string          `json:"description,omitempty,max=255"`
	AssetID     *uint           `json:"asset_id,omitempty"`
}

type TransactionSummary struct {
	TotalIncome  float64 `json:"total_income"`
	TotalExpense float64 `json:"total_expense"`
	Balance      float64 `json:"balance"`
}
