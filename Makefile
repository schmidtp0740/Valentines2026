IMAGE_NAME ?= valentines-invite-2026
CONTAINER_NAME ?= valentines-invite-2026-dev
PORT ?= 5173

.PHONY: dev build run stop clean

build:
	docker build -t $(IMAGE_NAME) .

run:
	docker run --rm -it \
		-p $(PORT):5173 \
		-v $(PWD):/app \
		-v /app/node_modules \
		--name $(CONTAINER_NAME) \
		$(IMAGE_NAME)

dev: build run

stop:
	docker stop $(CONTAINER_NAME)

clean:
	docker rmi $(IMAGE_NAME)
