/**
 * Registers its cleanup first, so errors logged on unmount are caught too.
 */
import '@testing-library/react';

import failOnConsole from 'jest-fail-on-console';

failOnConsole();
