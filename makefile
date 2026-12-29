patch:
	$(MAKE) -C packages/ui-kit publish-patch
	$(MAKE) -C packages/storybook deploy

minor:
	$(MAKE) -C packages/ui-kit publish-minor
	$(MAKE) -C packages/storybook deploy

page-layers:
	$(MAKE) -C packages/page-layers publish

page-layers-patch:
	$(MAKE) -C packages/page-layers publish-patch

page-layers-minor:
	$(MAKE) -C packages/page-layers publish-minor

storybook:
	$(MAKE) -C packages/storybook deploy

build-storybook:
	$(MAKE) -C packages/storybook build

push-storybook:
	$(MAKE) -C packages/storybook push
