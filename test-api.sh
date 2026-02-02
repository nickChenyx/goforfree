#!/bin/bash

# API 测试脚本

BASE_URL="http://localhost:8080/api"
TOKEN=""

echo "🧪 开始 API 测试..."
echo ""

# 1. 测试注册
echo "1️⃣ 测试注册..."
REGISTER_RESP=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@test.com","password":"password123"}')
echo "   响应: $REGISTER_RESP"
echo ""

# 2. 测试登录
echo "2️⃣ 测试登录..."
LOGIN_RESP=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123"}')
echo "   响应: $LOGIN_RESP"

# 提取 token
TOKEN=$(echo "$LOGIN_RESP" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
echo "   Token: ${TOKEN:0:50}..."
echo ""

if [ -z "$TOKEN" ]; then
    echo "❌ 登录失败，无法获取 token"
    exit 1
fi

# 3. 测试获取当前用户
echo "3️⃣ 测试获取当前用户..."
ME_RESP=$(curl -s -X GET "$BASE_URL/me" \
  -H "Authorization: Bearer $TOKEN")
echo "   响应: $ME_RESP"
echo ""

# 4. 测试创建资产
echo "4️⃣ 测试创建资产..."
ASSET1=$(curl -s -X POST "$BASE_URL/assets" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name":"招商银行","type":"cash","amount":50000,"currency":"CNY"}')
echo "   响应: $ASSET1"
echo ""

ASSET2=$(curl -s -X POST "$BASE_URL/assets" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name":"腾讯股票","type":"stock","amount":100000,"currency":"HKD"}')
echo "   响应: $ASSET2"
echo ""

# 5. 测试获取资产列表
echo "5️⃣ 测试获取资产列表..."
ASSETS=$(curl -s -X GET "$BASE_URL/assets" \
  -H "Authorization: Bearer $TOKEN")
echo "   响应: $ASSETS"
echo ""

# 6. 测试获取资产汇总
echo "6️⃣ 测试获取资产汇总..."
ASSET_SUMMARY=$(curl -s -X GET "$BASE_URL/assets/summary" \
  -H "Authorization: Bearer $TOKEN")
echo "   响应: $ASSET_SUMMARY"
echo ""

# 7. 测试创建负债
echo "7️⃣ 测试创建负债..."
LIABILITY1=$(curl -s -X POST "$BASE_URL/liabilities" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name":"招商银行信用卡","type":"credit_card","amount":5000,"currency":"CNY","credit_limit":30000,"due_date":15}')
echo "   响应: $LIABILITY1"
echo ""

# 8. 测试获取负债列表
echo "8️⃣ 测试获取负债列表..."
LIABILITIES=$(curl -s -X GET "$BASE_URL/liabilities" \
  -H "Authorization: Bearer $TOKEN")
echo "   响应: $LIABILITIES"
echo ""

# 9. 测试获取负债汇总
echo "9️⃣ 测试获取负债汇总..."
LIABILITY_SUMMARY=$(curl -s -X GET "$BASE_URL/liabilities/summary" \
  -H "Authorization: Bearer $TOKEN")
echo "   响应: $LIABILITY_SUMMARY"
echo ""

echo "=========================================="
echo "✅ 所有 API 测试完成!"
echo "=========================================="
