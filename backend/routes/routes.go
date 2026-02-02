package routes

import (
	"xiaoxin-retirement/controllers"
	"xiaoxin-retirement/middleware"

	"github.com/gin-gonic/gin"
)

func SetupRoutes(r *gin.Engine) {
	authController := controllers.NewAuthController()
	assetController := controllers.NewAssetController()
	liabilityController := controllers.NewLiabilityController()

	// 公开路由
	api := r.Group("/api")
	{
		auth := api.Group("/auth")
		{
			auth.POST("/register", authController.Register)
			auth.POST("/login", authController.Login)
		}
	}

	// 需要认证的路由
	authorized := api.Group("/")
	authorized.Use(middleware.JWTAuth())
	{
		// 用户相关
		authorized.GET("/me", authController.GetMe)

		// 资产相关
		authorized.GET("/assets", assetController.GetAssets)
		authorized.GET("/assets/summary", assetController.GetAssetSummary)
		authorized.GET("/assets/:id", assetController.GetAsset)
		authorized.POST("/assets", assetController.CreateAsset)
		authorized.PUT("/assets/:id", assetController.UpdateAsset)
		authorized.DELETE("/assets/:id", assetController.DeleteAsset)

		// 负债相关
		authorized.GET("/liabilities", liabilityController.GetLiabilities)
		authorized.GET("/liabilities/summary", liabilityController.GetLiabilitySummary)
		authorized.GET("/liabilities/:id", liabilityController.GetLiability)
		authorized.POST("/liabilities", liabilityController.CreateLiability)
		authorized.PUT("/liabilities/:id", liabilityController.UpdateLiability)
		authorized.DELETE("/liabilities/:id", liabilityController.DeleteLiability)
	}
}
