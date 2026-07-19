.PHONY: setup dev test cad validate docker
setup:
	./scripts/setup.sh
dev:
	pnpm dev
test:
	./scripts/run-tests.sh
cad:
	python3 cad/src/generate_cad.py --scale 20 --export-all
validate:
	python3 cad/validation/validate_print_files.py
docker:
	docker compose up --build
