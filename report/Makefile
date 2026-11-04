TECTONIC ?= tectonic
.PHONY: pdf
pdf:
	mkdir -p build
	$(TECTONIC) --keep-logs --keep-intermediates --outdir build main.tex
	cp build/main.pdf sprawozdanie.pdf
