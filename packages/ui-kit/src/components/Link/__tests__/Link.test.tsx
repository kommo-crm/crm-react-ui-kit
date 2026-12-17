import React from 'react';
import { render, screen } from '@testing-library/react';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { type LinkProps, Link, LinkPrimaryTheme } from '..';

import '@testing-library/jest-dom';

const renderLink = (props: Partial<LinkProps>) => {
  return render(
    <Link role="link" theme={LinkPrimaryTheme} {...props}>
      Go to Dashboard
    </Link>
  );
};

describe('Link', () => {
  itFollowsComponentContract({
    component: Link,
    displayName: 'Link',
    props: {
      theme: LinkPrimaryTheme,
      href: '#dashboard',
      children: 'Go to Dashboard',
    },
  });

  it('should be defined', () => {
    expect(Link).toBeDefined();
  });

  it('should renders as an anchor element', async () => {
    renderLink({});

    expect(screen.getByRole('link')).toBeInTheDocument();
  });

  it('should renders children correctly', () => {
    renderLink({});

    expect(screen.getByText('Go to Dashboard')).toBeInTheDocument();
  });
});
