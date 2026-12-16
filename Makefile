.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara871 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara871 demo

grafico:
	./bin/ara871 grafico assets/grafico.svg

serve:
	./bin/ara871 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara871 grafico .grafico-check.svg
	diff assets/grafico.svg .grafico-check.svg
	rm -f .grafico-check.svg
	./bin/ara871 demo > /dev/null
	./bin/ara871 set exemplo/playlist.json > /dev/null

clean:
	rm -rf node_modules dist .grafico-check.svg
