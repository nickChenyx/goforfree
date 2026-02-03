package controllers

import (
	"net/http"
	"xiaoxin-retirement/config"
	"xiaoxin-retirement/models"

	"github.com/gin-gonic/gin"
)

type AccountController struct{}

func NewAccountController() *AccountController {
	return &AccountController{}
}

// GetAccounts 获取用户的所有账户
func (ac *AccountController) GetAccounts(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var accounts []models.Account
	if err := config.DB.Where("user_id = ?", userID).Find(&accounts).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取账户失败"})
		return
	}

	// 获取每个账户的资产统计
	var result []gin.H
	for _, account := range accounts {
		var assetCount int64
		var totalAmount float64
		config.DB.Model(&models.Asset{}).Where("account_id = ?", account.ID).Count(&assetCount)
		config.DB.Model(&models.Asset{}).Where("account_id = ?", account.ID).Select("COALESCE(SUM(amount), 0)").Scan(&totalAmount)

		result = append(result, gin.H{
			"id":          account.ID,
			"name":        account.Name,
			"type":        account.Type,
			"institution": account.Institution,
			"created_at":  account.CreatedAt,
			"asset_count": assetCount,
			"total_amount": totalAmount,
		})
	}

	c.JSON(http.StatusOK, gin.H{"data": result})
}

// GetAccount 获取单个账户
func (ac *AccountController) GetAccount(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	id := c.Param("id")
	var account models.Account
	if err := config.DB.Where("id = ? AND user_id = ?", id, userID).First(&account).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "账户不存在"})
		return
	}

	// 获取该账户下的资产
	var assets []models.Asset
	config.DB.Where("account_id = ?", account.ID).Find(&assets)

	c.JSON(http.StatusOK, gin.H{
		"data": gin.H{
			"account": account,
			"assets":  assets,
		},
	})
}

// CreateAccount 创建账户
func (ac *AccountController) CreateAccount(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var input models.AccountInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	account := models.Account{
		UserID:      userID.(uint),
		Name:        input.Name,
		Type:        input.Type,
		Institution: input.Institution,
	}

	if err := config.DB.Create(&account).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "创建账户失败"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"data": account})
}

// UpdateAccount 更新账户
func (ac *AccountController) UpdateAccount(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	id := c.Param("id")
	var account models.Account
	if err := config.DB.Where("id = ? AND user_id = ?", id, userID).First(&account).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "账户不存在"})
		return
	}

	var input models.AccountInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	account.Name = input.Name
	account.Type = input.Type
	account.Institution = input.Institution

	if err := config.DB.Save(&account).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "更新账户失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": account})
}

// DeleteAccount 删除账户
func (ac *AccountController) DeleteAccount(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	id := c.Param("id")
	var account models.Account
	if err := config.DB.Where("id = ? AND user_id = ?", id, userID).First(&account).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "账户不存在"})
		return
	}

	// 检查是否有资产关联
	var assetCount int64
	config.DB.Model(&models.Asset{}).Where("account_id = ?", account.ID).Count(&assetCount)
	if assetCount > 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "该账户下还有资产，请先转移或删除资产"})
		return
	}

	if err := config.DB.Delete(&account).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除账户失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "删除成功"})
}
