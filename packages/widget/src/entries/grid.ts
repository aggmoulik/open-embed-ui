/**
 * Per-layout IIFE entry: only bundles GridLayout. Used by static-export
 * users who pick a layout at build time.
 */
import { bootWithLayout } from '../boot';
import { GridLayout } from '@openembedui/widget-components';

bootWithLayout('grid', GridLayout);
