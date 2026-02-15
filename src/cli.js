#!/usr/bin/env node

import meow from 'meow';
import { Utilities } from './utilities.js';

const cli = meow(
  `
  Usage
    $ mx-yml-gen

  Options
    --name     Session name for the Tmuxinator configuration (required)
    --editor   Editor to open in the first pane (default: nvim, use 'none' to skip)
    --cp       Copy generated file to ~/.tmuxinator/ folder (default: false)
    --mode     Template mode: 'default' (3 panes) or 'amk' (single pane) (default: default)

  Examples
    $ mx-yml-gen --name=myproject
    $ mx-yml-gen --name=myproject --editor=vim --cp=true
    $ mx-yml-gen --name=myproject --editor=none --cp=true --mode=amk
`,
  {
    importMeta: import.meta,
    flags: {
      name: {
        type: 'string',
        isRequired: true,
      },
      editor: {
        type: 'string',
        default: 'nvim',
      },
      copy2config: {
        type: 'boolean',
        alias: 'cp',
        default: false,
      },
      mode: {
        type: 'string',
        default: 'default',
      },
    },
  }
);

try {
  Utilities.tmuxinatorYAMLgen(cli.flags);
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exit(1);
}
