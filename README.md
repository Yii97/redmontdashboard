# Redmont Energy Advisory — Project Dashboard

## 本地运行

```bash
npm install
npm run dev
```

## 部署到 Vercel

### 方法一：通过 GitHub（推荐）

1. 在 GitHub 上创建一个新 repo（可以是 private）
2. 把这个项目推上去：
   ```bash
   git init
   git add .
   git commit -m "initial commit"
   git branch -M main
   git remote add origin https://github.com/你的用户名/redmont-dashboard.git
   git push -u origin main
   ```
3. 打开 [vercel.com](https://vercel.com)，登录后点 **Add New → Project**
4. 选择刚才的 GitHub repo，点 **Deploy**
5. Vercel 会自动检测 Vite 项目，无需额外配置
6. 部署完成后会得到一个 `https://xxx.vercel.app` 的链接

### 方法二：Vercel CLI（直接命令行部署）

```bash
npm i -g vercel
vercel
```

按提示操作即可，几秒钟就部署完成。

## 技术栈

- React 18
- Vite 5
- Recharts（图表库）
