package controllers

import (
	"net/http"
	"xiaoxin-retirement/config"
	"xiaoxin-retirement/models"

	"github.com/gin-gonic/gin"
)

type LiabilityController struct{}

func NewLiabilityController() *LiabilityController {
	return &LiabilityController{}
}

// GetLiabilities 获取用户的所有负债
func (lc *LiabilityController) GetLiabilities(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var liabilities []models.Liability
	if err := config.DB.Where("user_id = ?", userID).Find(&liabilities).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取负债失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": liabilities})
}

// GetLiability 获取单个负债
func (lc *LiabilityController) GetLiability(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	id := c.Param("id")
	var liability models.Liability
	if err := config.DB.Where("id = ? AND user_id = ?", id, userID).First(&liability).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "负债不存在"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": liability})
}

// CreateLiability 创建负债
func (lc *LiabilityController) CreateLiability(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var input models.LiabilityInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	liability := models.Liability{
		UserID:       userID.(uint),
		Name:         input.Name,
		Type:         input.Type,
		Amount:       input.Amount,
		Currency:     input.Currency,
		InterestRate: input.InterestRate,
		DueDate:      input.DueDate,
		CreditLimit:  input.CreditLimit,
	}

	if err := config.DB.Create(&liability).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "创建负债失败"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"data": liability})
}

// UpdateLiability 更新负债
func (lc *LiabilityController) UpdateLiability(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	id := c.Param("id")
	var liability models.Liability
	if err := config.DB.Where("id = ? AND user_id = ?", id, userID).First(&liability).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "负债不存在"})
		return
	}

	var input models.LiabilityInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	liability.Name = input.Name
	liability.Type = input.Type
	liability.Amount = input.Amount
	liability.Currency = input.Currency
	liability.InterestRate = input.InterestRate
	liability.DueDate = input.DueDate
	liability.CreditLimit = input.CreditLimit

	if err := config.DB.Save(&liability).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "更新负债失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": liability})
}

// DeleteLiability 删除负债
func (lc *LiabilityController) DeleteLiability(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	id := c.Param("id")
	var liability models.Liability
	if err := config.DB.Where("id = ? AND user_id = ?", id, userID).First(&liability).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "负债不存在"})
		return
	}

	if err := config.DB.Delete(&liability).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除负债失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "删除成功"})
}

// GetLiabilitySummary 获取负债汇总
func (lc *LiabilityController) GetLiabilitySummary(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var liabilities []models.Liability
	if err := config.DB.Where("user_id = ?", userID).Find(&liabilities).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取负债失败"})
		return
	}

	// 计算汇总
	total := 0.0
	typeMap := make(map[models.LiabilityType]float64)
	for _, liability := range liabilities {
		total += liability.Amount
		typeMap[liability.Type] += liability.Amount
	}

	c.JSON(http.StatusOK, gin.H{
		"total": total,
		"by_type": typeMap,
	})
}
