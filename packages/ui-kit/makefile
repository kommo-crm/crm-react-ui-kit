lint:
	yarn lint

build:
	yarn build

# The types and the build of the kit need built page-layers
build-page-layers:
	$(MAKE) -C ../page-layers build

# Without this version in npm the kit can't be installed
check-page-layers:
	@version=$$(node -p "require('./package.json').dependencies['@kommo-crm/page-layers']"); \
	test -n "$$(npm view @kommo-crm/page-layers@$$version version 2>/dev/null)" || \
	{ echo "Publish @kommo-crm/page-layers@$$version first: make page-layers"; exit 1; }

publish-patch: check-page-layers build-page-layers
	yarn lint
	npm version patch
	npm login
	yarn build
	npm publish

publish-minor: check-page-layers build-page-layers
	yarn lint
	npm version minor
	npm login
	yarn build
	npm publish
