/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 自定义颜色主题（小新退休风格）
        primary: {
          DEFAULT: '#FFFFFF',
          dark: '#E5E5E5',
        },
        background: {
          DEFAULT: '#0D0D0D',
          card: '#1A1A1A',
          border: '#2A2A2A',
        },
        profit: '#10B981',  // 收益 - 绿色
        loss: '#EF4444',    // 亏损 - 红色
        warning: '#F59E0B', // 预警 - 琥珀色
      },
    },
  },
  plugins: [],
}
