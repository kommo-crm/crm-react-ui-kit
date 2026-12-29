lint:
	yarn lint

build:
	yarn build

# Publishes the version from package.json as it is
publish:
	yarn lint
	npm login
	yarn build
	npm publish

# The kit depends on the exact version, otherwise yarn takes page-layers from npm
# instead of this workspace
update-kit:
	cd ../ui-kit && npm pkg set "dependencies.@kommo-crm/page-layers=$$(node -p "require('../page-layers/package.json').version")"

publish-patch:
	yarn lint
	npm version patch
	$(MAKE) update-kit
	npm login
	yarn build
	npm publish

publish-minor:
	yarn lint
	npm version minor
	$(MAKE) update-kit
	npm login
	yarn build
	npm publish
