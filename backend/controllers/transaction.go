package controllers

import (
	"net/http"
	"strconv"
	"time"
	"xiaoxin-retirement/config"
	"xiaoxin-retirement/models"

	"github.com/gin-gonic/gin"
)

type TransactionController struct{}

func NewTransactionController() *TransactionController {
	return &TransactionController{}
}

// GetTransactions 获取交易列表（支持筛选和分页）
func (tc *TransactionController) GetTransactions(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	// 分页参数
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "20"))
	if page < 1 {
		page = 1
	}
	if pageSize < 1 || pageSize > 100 {
		pageSize = 20
	}
	offset := (page - 1) * pageSize

	// 构建查询
	query := config.DB.Where("user_id = ?", userID)

	// 筛选参数
	if t := c.Query("type"); t != "" {
		query = query.Where("type = ?", t)
	}
	if category := c.Query("category"); category != "" {
		query = query.Where("category = ?", category)
	}
	if startDate := c.Query("start_date"); startDate != "" {
		query = query.Where("date >= ?", startDate)
	}
	if endDate := c.Query("end_date"); endDate != "" {
		query = query.Where("date <= ?", endDate)
	}
	if minAmount := c.Query("min_amount"); minAmount != "" {
		query = query.Where("amount >= ?", minAmount)
	}
	if maxAmount := c.Query("max_amount"); maxAmount != "" {
		query = query.Where("amount <= ?", maxAmount)
	}
	if keyword := c.Query("keyword"); keyword != "" {
		query = query.Where("description LIKE ?", "%"+keyword+"%")
	}

	// 获取总数
	var total int64
	query.Model(&models.Transaction{}).Count(&total)

	// 获取数据
	var transactions []models.Transaction
	query.Order("date DESC, created_at DESC").
		Limit(pageSize).
		Offset(offset).
		Find(&transactions)

	c.JSON(http.StatusOK, gin.H{
		"data":      transactions,
		"total":     total,
		"page":      page,
		"page_size": pageSize,
	})
}

// GetTransaction 获取单个交易
func (tc *TransactionController) GetTransaction(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	id := c.Param("id")
	var transaction models.Transaction
	if err := config.DB.Where("id = ? AND user_id = ?", id, userID).First(&transaction).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "交易记录不存在"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": transaction})
}

// CreateTransaction 创建交易
func (tc *TransactionController) CreateTransaction(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	// 使用临时结构体解析日期字符串
	var input struct {
		Type        models.TransactionType `json:"type" binding:"required,oneof=income expense transfer"`
		Category    string                 `json:"category" binding:"required,max=20"`
		Amount      float64                `json:"amount" binding:"required,gt=0"`
		Currency    string                 `json:"currency" binding:"required,len=3"`
		Date        string                 `json:"date" binding:"required"`
		Description string                 `json:"description,omitempty,max=255"`
		AssetID     *uint                  `json:"asset_id,omitempty"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// 解析日期
	date, err := time.Parse("2006-01-02", input.Date)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "日期格式错误，应为 YYYY-MM-DD"})
		return
	}

	transaction := models.Transaction{
		UserID:      userID.(uint),
		Type:        input.Type,
		Category:    input.Category,
		Amount:      input.Amount,
		Currency:    input.Currency,
		Date:        date,
		Description: input.Description,
		AssetID:     input.AssetID,
	}

	if err := config.DB.Create(&transaction).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "创建交易记录失败"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"data": transaction})
}

// UpdateTransaction 更新交易
func (tc *TransactionController) UpdateTransaction(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	id := c.Param("id")
	var transaction models.Transaction
	if err := config.DB.Where("id = ? AND user_id = ?", id, userID).First(&transaction).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "交易记录不存在"})
		return
	}

	var input struct {
		Type        models.TransactionType `json:"type" binding:"required,oneof=income expense transfer"`
		Category    string                 `json:"category" binding:"required,max=20"`
		Amount      float64                `json:"amount" binding:"required,gt=0"`
		Currency    string                 `json:"currency" binding:"required,len=3"`
		Date        string                 `json:"date" binding:"required"`
		Description string                 `json:"description,omitempty,max=255"`
		AssetID     *uint                  `json:"asset_id,omitempty"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// 解析日期
	date, err := time.Parse("2006-01-02", input.Date)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "日期格式错误，应为 YYYY-MM-DD"})
		return
	}

	transaction.Type = input.Type
	transaction.Category = input.Category
	transaction.Amount = input.Amount
	transaction.Currency = input.Currency
	transaction.Date = date
	transaction.Description = input.Description
	transaction.AssetID = input.AssetID

	if err := config.DB.Save(&transaction).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "更新交易记录失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": transaction})
}

// DeleteTransaction 删除交易
func (tc *TransactionController) DeleteTransaction(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	id := c.Param("id")
	var transaction models.Transaction
	if err := config.DB.Where("id = ? AND user_id = ?", id, userID).First(&transaction).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "交易记录不存在"})
		return
	}

	if err := config.DB.Delete(&transaction).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除交易记录失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "删除成功"})
}

// GetTransactionSummary 获取交易汇总统计
func (tc *TransactionController) GetTransactionSummary(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	// 默认查询本月
	now := time.Now()
	startOfMonth := time.Date(now.Year(), now.Month(), 1, 0, 0, 0, 0, now.Location())
	endOfMonth := startOfMonth.AddDate(0, 1, 0).Add(-time.Second)

	// 允许自定义日期范围
	if start := c.Query("start_date"); start != "" {
		if t, err := time.Parse("2006-01-02", start); err == nil {
			startOfMonth = t
		}
	}
	if end := c.Query("end_date"); end != "" {
		if t, err := time.Parse("2006-01-02", end); err == nil {
			endOfMonth = time.Date(t.Year(), t.Month(), t.Day(), 23, 59, 59, 0, t.Location())
		}
	}

	var totalIncome, totalExpense float64

	config.DB.Model(&models.Transaction{}).
		Where("user_id = ? AND type = ? AND date >= ? AND date <= ?", userID, models.TransactionTypeIncome, startOfMonth, endOfMonth).
		Select("COALESCE(SUM(amount), 0)").
		Scan(&totalIncome)

	config.DB.Model(&models.Transaction{}).
		Where("user_id = ? AND type = ? AND date >= ? AND date <= ?", userID, models.TransactionTypeExpense, startOfMonth, endOfMonth).
		Select("COALESCE(SUM(amount), 0)").
		Scan(&totalExpense)

	// 按分类统计支出
	var expenseByCategory []gin.H
	config.DB.Model(&models.Transaction{}).
		Select("category, SUM(amount) as amount").
		Where("user_id = ? AND type = ? AND date >= ? AND date <= ?", userID, models.TransactionTypeExpense, startOfMonth, endOfMonth).
		Group("category").
		Scan(&expenseByCategory)

	// 按分类统计收入
	var incomeByCategory []gin.H
	config.DB.Model(&models.Transaction{}).
		Select("category, SUM(amount) as amount").
		Where("user_id = ? AND type = ? AND date >= ? AND date <= ?", userID, models.TransactionTypeIncome, startOfMonth, endOfMonth).
		Group("category").
		Scan(&incomeByCategory)

	c.JSON(http.StatusOK, gin.H{
		"period": gin.H{
			"start_date": startOfMonth.Format("2006-01-02"),
			"end_date":   endOfMonth.Format("2006-01-02"),
		},
		"total_income":       totalIncome,
		"total_expense":      totalExpense,
		"balance":            totalIncome - totalExpense,
		"expense_by_category": expenseByCategory,
		"income_by_category":  incomeByCategory,
	})
}
