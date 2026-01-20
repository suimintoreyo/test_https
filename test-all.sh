#!/bin/bash

echo "Running all tests for Task Management Application..."

echo ""
echo "=========================================="
echo "🧪 Backend API Tests"
echo "=========================================="
cd backend
npm test
BACKEND_EXIT_CODE=$?
cd ..

if [ $BACKEND_EXIT_CODE -ne 0 ]; then
    echo "❌ Backend tests failed!"
    exit 1
fi

echo ""
echo "=========================================="
echo "🧪 Frontend Unit Tests"
echo "=========================================="
cd frontend
npm run test:run
FRONTEND_EXIT_CODE=$?
cd ..

if [ $FRONTEND_EXIT_CODE -ne 0 ]; then
    echo "❌ Frontend unit tests failed!"
    exit 1
fi

echo ""
echo "=========================================="
echo "🧪 E2E Tests"
echo "=========================================="
cd frontend

echo "Starting backend server..."
cd ../backend
npm start &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"

sleep 3

cd ../frontend
npm run test:e2e
E2E_EXIT_CODE=$?

kill $BACKEND_PID 2>/dev/null

cd ..

if [ $E2E_EXIT_CODE -ne 0 ]; then
    echo "❌ E2E tests failed!"
    exit 1
fi

echo ""
echo "=========================================="
echo "✅ All tests passed!"
echo "=========================================="
echo ""
echo "Test Summary:"
echo "  - Backend:    ✓ PASSED"
echo "  - Frontend:   ✓ PASSED"
echo "  - E2E:        ✓ PASSED"
echo ""
