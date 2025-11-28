# استخدم صورة Node.js أساسية
FROM node:20-alpine

# قم بتعيين دليل العمل داخل الحاوية
WORKDIR /app

# انسخ ملفات package.json و package-lock.json
COPY package*.json ./

# قم بتثبيت التبعيات
RUN npm install

# انسخ باقي ملفات التطبيق
COPY . .

# المنفذ الذي يستمع إليه التطبيق (عادةً 3000 في server.js)
EXPOSE 3000

# أمر تشغيل التطبيق
CMD ["node", "server.js"]
