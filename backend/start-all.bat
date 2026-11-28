@echo off
echo ========================================================
echo Starting Cinepass Movie Booking Microservices Ecosystem
echo ========================================================

echo Starting Eureka Server on port 8761...
start "Eureka Server [8761]" cmd /k ".\mvnw.cmd -pl eureka-server spring-boot:run"
timeout /t 10 /nobreak >nul

echo Starting API Gateway on port 8000...
start "API Gateway [8000]" cmd /k ".\mvnw.cmd -pl api-gateway spring-boot:run "-Dspring-boot.run.jvmArguments=-Xms32m -Xmx128m -Xss256k""

echo Starting User Service on port 8001...
start "User Service [8001]" cmd /k ".\mvnw.cmd -pl user-service spring-boot:run "-Dspring-boot.run.jvmArguments=-Xms32m -Xmx128m -Xss256k""

echo Starting Movie Service on port 8002...
start "Movie Service [8002]" cmd /k ".\mvnw.cmd -pl movie-service spring-boot:run "-Dspring-boot.run.jvmArguments=-Xms32m -Xmx128m -Xss256k""

echo Starting Theater Service on port 8003...
start "Theater Service [8003]" cmd /k ".\mvnw.cmd -pl theater-service spring-boot:run "-Dspring-boot.run.jvmArguments=-Xms32m -Xmx128m -Xss256k""

echo Starting Booking Service on port 8004...
start "Booking Service [8004]" cmd /k ".\mvnw.cmd -pl booking-service spring-boot:run "-Dspring-boot.run.jvmArguments=-Xms32m -Xmx128m -Xss256k""

echo ========================================================
echo All microservices launched!
echo Eureka Dashboard: http://localhost:8761
echo API Gateway:      http://localhost:8000
echo Swagger UI:       http://localhost:8000/swagger-ui.html
echo ========================================================
