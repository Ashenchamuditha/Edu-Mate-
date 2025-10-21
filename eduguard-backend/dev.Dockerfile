FROM bellsoft/liberica-openjdk-alpine:17 AS builder

WORKDIR /home/app
ADD ./ /home/app/EduGuard

# Install dos2unix to handle Windows line endings
RUN apk add --no-cache dos2unix && \
    dos2unix /home/app/EduGuard/mvnw && \
    chmod +x /home/app/EduGuard/mvnw
RUN cd EduGuard && ./mvnw -Dmaven.test.skip=true clean package


FROM bellsoft/liberica-openjre-alpine:17

WORKDIR /home/app
RUN apk add --no-cache tzdata && \
    cp /usr/share/zoneinfo/Asia/Colombo /etc/localtime && \
    echo "Asia/Colombo" > /etc/timezone && \
    apk del tzdata

EXPOSE 8080
SHELL ["/bin/sh", "-c"]
ENTRYPOINT java -jar ./EduGuard.jar
COPY --from=builder /home/app/EduGuard/target/*.jar EduGuard.jar
