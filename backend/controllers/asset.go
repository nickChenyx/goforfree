package controllers

import (
	"net/http"
	"xiaoxin-retirement/config"
	"xiaoxin-retirement/models"

	"github.com/gin-gonic/gin"
)

type AssetController struct{}

func NewAssetController() *AssetController {
	return &AssetController{}
}

// GetAssets 获取用户的所有资产
func (ac *AssetController) GetAssets(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var assets []models.Asset
	if err := config.DB.Where("user_id = ?", userID).Find(&assets).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取资产失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": assets})
}

// GetAsset 获取单个资产
func (ac *AssetController) GetAsset(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	id := c.Param("id")
	var asset models.Asset
	if err := config.DB.Where("id = ? AND user_id = ?", id, userID).First(&asset).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "资产不存在"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": asset})
}

// CreateAsset 创建资产
func (ac *AssetController) CreateAsset(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var input models.AssetInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	asset := models.Asset{
		UserID:    userID.(uint),
		Name:      input.Name,
		Type:      input.Type,
		Amount:    input.Amount,
		Currency:  input.Currency,
		AccountID: input.AccountID,
	}

	if err := config.DB.Create(&asset).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "创建资产失败"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"data": asset})
}

// UpdateAsset 更新资产
func (ac *AssetController) UpdateAsset(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	id := c.Param("id")
	var asset models.Asset
	if err := config.DB.Where("id = ? AND user_id = ?", id, userID).First(&asset).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "资产不存在"})
		return
	}

	var input models.AssetInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	asset.Name = input.Name
	asset.Type = input.Type
	asset.Amount = input.Amount
	asset.Currency = input.Currency
	asset.AccountID = input.AccountID

	if err := config.DB.Save(&asset).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "更新资产失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": asset})
}

// DeleteAsset 删除资产
func (ac *AssetController) DeleteAsset(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	id := c.Param("id")
	var asset models.Asset
	if err := config.DB.Where("id = ? AND user_id = ?", id, userID).First(&asset).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "资产不存在"})
		return
	}

	if err := config.DB.Delete(&asset).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除资产失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "删除成功"})
}

// GetAssetSummary 获取资产汇总（增强版）
func (ac *AssetController) GetAssetSummary(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	var assets []models.Asset
	if err := config.DB.Where("user_id = ?", userID).Find(&assets).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取资产失败"})
		return
	}

	// 计算汇总
	total := 0.0
	typeMap := make(map[models.AssetType]float64)
	typeCount := make(map[models.AssetType]int)
	currencyMap := make(map[string]float64)
	
	for _, asset := range assets {
		total += asset.Amount
		typeMap[asset.Type] += asset.Amount
		typeCount[asset.Type]++
		currencyMap[asset.Currency] += asset.Amount
	}

	var byType []models.AssetSummary
	for t, amount := range typeMap {
		percentage := 0.0
		if total > 0 {
			percentage = (amount / total) * 100
		}
		byType = append(byType, models.AssetSummary{
			Type:       t,
			Amount:     amount,
			Percentage: percentage,
			Count:      typeCount[t],
		})
	}

	// 按币种统计
	var byCurrency []gin.H
	for currency, amount := range currencyMap {
		byCurrency = append(byCurrency, gin.H{
			"currency": currency,
			"amount":   amount,
		})
	}

	c.JSON(http.StatusOK, gin.H{
		"total":       total,
		"count":       len(assets),
		"by_type":     byType,
		"by_currency": byCurrency,
	})
}

// GetAssetsByType 按类型获取资产
func (ac *AssetController) GetAssetsByType(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "未授权"})
		return
	}

	assetType := c.Param("type")
	if assetType == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "资产类型不能为空"})
		return
	}

	var assets []models.Asset
	if err := config.DB.Where("user_id = ? AND type = ?", userID, assetType).Find(&assets).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取资产失败"})
		return
	}

	total := 0.0
	for _, asset := range assets {
		total += asset.Amount
	}

	c.JSON(http.StatusOK, gin.H{
		"type":   assetType,
		"total":  total,
		"count":  len(assets),
		"assets": assets,
	})
}
