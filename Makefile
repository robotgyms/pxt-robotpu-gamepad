.PHONY: target install build check test release tag push-tag clean tutlabel tutcode extreview checkpkgcfg help

PXT ?= pxt
# extra args for pxt build, e.g. make test PXTARGS=--cloud (C++ packages)
PXTARGS ?=

# Normalize the version: pxt.json wants x.y.z, the git tag wants vx.y.z.
PXT_VERSION := $(shell echo "$(VERSION)" | sed 's/^v//')
GIT_VERSION := $(shell echo "$(VERSION)" | awk '{sub(/^v?/,""); print "v"$$1}')

target:
	$(PXT) target microbit

install: target
	$(PXT) install

build: install
	$(PXT) build $(PXTARGS)

check: build

checkpkgcfg:
	$(PXT) checkpkgcfg

# Label tutorial code fences: ```typescript (full program) vs
# ```typescript-fragment (references names it doesn't declare).
tutlabel:
	python3 tools/label_tutorial_snippets.py

# Compile all full-program tutorial snippets in one pxt build.
# Snippets referencing packages outside this repo's deps are skipped.
tutcode:
	python3 tools/check_tutorial_code.py $(PXTARGS) --skip-ns robotPuPro.

# MakeCode extension-approval checklist (required files, package config,
# jsdoc coverage). Warns don't fail; missing files/config do.
extreview:
	python3 tools/check_extension.py

test: checkpkgcfg build tutcode extreview

release: test
	@test -n "$(VERSION)" || (echo "Usage: make release VERSION=[v]x.y.z" && exit 1)
	python3 -c 'import json; p="pxt.json"; v="$(PXT_VERSION)"; data=json.load(open(p)); data["version"]=v; open(p,"w").write(json.dumps(data, indent=4) + "\n")'
	git add -A
	git diff --cached --quiet --exit-code || git commit -m "Release $(GIT_VERSION)"
	git push
	$(MAKE) push-tag VERSION=$(GIT_VERSION)

tag:
	@test -n "$(VERSION)" || (echo "Usage: make tag VERSION=[v]x.y.z" && exit 1)
	git rev-parse "$(GIT_VERSION)" >/dev/null 2>&1 || git tag "$(GIT_VERSION)"

push-tag: tag
	git push origin "$(GIT_VERSION)"

clean:
	rm -rf built

help:
	@echo "Available targets:"
	@echo "  make target - install/init the MakeCode micro:bit target"
	@echo "  make install - install MakeCode package dependencies"
	@echo "  make build  - init target, install dependencies, and compile the MakeCode extension"
	@echo "  make check  - alias for build"
	@echo "  make test   - build + tutorial code check"
	@echo "  make tutcode - compile all full-program tutorial snippets"
	@echo "  make tutlabel - auto-label tutorial code fences"
	@echo "  make release VERSION=0.1.1 - run full test suite, then bump pxt.json, commit, push, tag"
	@echo "  make release VERSION=v0.1.1 - same as above"
	@echo "  make tag VERSION=0.1.1 - create a local release tag (always normalized to v0.1.1)"
	@echo "  make push-tag VERSION=0.1.1 - create and push the release tag"
	@echo "  make clean  - remove local PXT build output"
