# DevOps Bootcamp - Quick Start Guide

## Prerequisites Check
Before starting, make sure you have:
- ✅ Node.js (v16+) installed
- ✅ MongoDB running (local or Atlas)
- ✅ Git installed

## Quick Start (Development)

1. **Open terminal in the backend directory**
   ```powershell
   cd "c:\Users\Administrator\OneDrive\Desktop\DevOps Blog\backend"
   ```

2. **Install dependencies**
   ```powershell
   npm install
   ```

3. **Start the development server**
   ```powershell
   npm run dev
   ```

4. **Open your browser**
   - Navigate to: http://localhost:3000
   - API Health Check: http://localhost:3000/api/health

## Quick Start (Production)

1. **Install dependencies and start**
   ```powershell
   cd "c:\Users\Administrator\OneDrive\Desktop\DevOps Blog\backend"
   npm install
   npm start
   ```

## What's included?

### 🎨 Frontend Features
- Modern, responsive design
- Interactive resource filtering
- Smooth animations and transitions
- Mobile-first responsive layout
- Beautiful gradient color scheme

### 🔧 Backend Features
- RESTful API with Express.js
- MongoDB integration with sample data
- Resource and course management
- Newsletter subscription system
- User management (ready for authentication)

### 📱 Responsive Design
- Desktop (1200px+)
- Tablet (768px-1199px) 
- Mobile (<768px)

## API Endpoints to Test

### Resources
- GET http://localhost:3000/api/resources
- GET http://localhost:3000/api/resources/featured

### Courses  
- GET http://localhost:3000/api/courses
- GET http://localhost:3000/api/courses/featured

### Newsletter
- POST http://localhost:3000/api/newsletter/subscribe
  ```json
  {
    "email": "test@example.com",
    "firstName": "John",
    "lastName": "Doe"
  }
  ```

### Health Check
- GET http://localhost:3000/api/health

## Troubleshooting

### MongoDB Connection Issues
If you see MongoDB connection errors:

1. **Install MongoDB locally:**
   - Download from: https://www.mongodb.com/try/download/community
   - Follow installation guide for Windows

2. **Or use MongoDB Atlas (Cloud):**
   - Sign up at: https://www.mongodb.com/atlas
   - Create a free cluster
   - Update MONGODB_URI in .env file

3. **Update .env file:**
   ```env
   MONGODB_URI=mongodb://localhost:27017/devops-bootcamp
   # OR for Atlas:
   # MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/devops-bootcamp
   ```

### Port Already in Use
If port 3000 is busy:
```powershell
# Kill process on port 3000
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F

# Or change port in .env
PORT=3001
```

### Dependencies Issues
```powershell
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

## Next Steps

1. **Explore the website** - Check out all the sections and interactive features
2. **Test the API** - Use Postman or curl to test the endpoints
3. **Customize** - Modify colors, content, or add new features
4. **Deploy** - Deploy to Heroku, Vercel, or your preferred platform

## Development Tips

- **Frontend files**: Located in `/frontend` folder
- **API files**: Located in `/backend` folder  
- **Sample data**: Automatically created on first run
- **Live reload**: Backend restarts automatically in dev mode
- **Logs**: Check console for any errors or info

Happy coding! 🚀
