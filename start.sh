#!/bin/bash
echo "🛡️  Starting GigShield..."
echo ""
echo "Make sure you've filled in backend/.env before running!"
echo ""

# Start backend
echo "▶ Starting Backend API (port 5000)..."
cd backend && npm install --silent && npm run seed 2>/dev/null; npm run dev &
BACKEND_PID=$!

sleep 3

# Start worker frontend
echo "▶ Starting Worker App (port 3000)..."
cd ../frontend-worker && npm install --silent && npm start &
WORKER_PID=$!

sleep 2

# Start admin frontend
echo "▶ Starting Admin App (port 3001)..."
cd ../frontend-admin && npm install --silent && npm start &
ADMIN_PID=$!

echo ""
echo "✅ GigShield running!"
echo "   Worker App:  http://localhost:3000"
echo "   Admin Panel: http://localhost:3001"
echo "   Backend API: http://localhost:5000/health"
echo ""
echo "Press Ctrl+C to stop all services."
wait
