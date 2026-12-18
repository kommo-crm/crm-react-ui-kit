import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { Badge, BadgeSafetyTheme } from '..';

describe('Badge', () => {
  itFollowsComponentContract({
    component: Badge,
    displayName: 'Badge',
    props: { theme: BadgeSafetyTheme, children: 'Badge' },
  });
});
