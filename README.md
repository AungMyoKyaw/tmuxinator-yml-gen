# tmuxinator-yml-gen

> **Tmuxinator YAML file generator**

A CLI tool to automatically generate [Tmuxinator](https://github.com/tmuxinator/tmuxinator) YAML configuration files from your project directories.

## Use Case

- If your work requires you to check on 10+ projects and switch between them frequently.
- Tired of manually creating Tmuxinator YAML files for multiple project folders?
- Here's a simple way to generate Tmuxinator YAML files automatically.
- You might already have a better solution, but I hope this helps you

<img src="./assets/demo.gif" align="center" alt="tmuxinator-yml-gen" width="100%"/>

## Prerequisites

- [Node.js](https://nodejs.org/) >= 12.22.3
- [Tmux](https://github.com/tmux/tmux)
- [Tmuxinator](https://github.com/tmuxinator/tmuxinator)

## Installation

```shell
npm install -g tmuxinator-yml-gen
```

## Usage

Switch to the root folder containing your project directories:

```
.
├── project-1
├── project-10
├── project-2
├── project-3
├── project-4
├── project-5
├── project-6
├── project-7
├── project-8
└── project-9
```

Run the following command:

```shell
mx-yml-gen --name=project-1 --editor=nvim --cp=true
```

### Options

| Option    | Description                                                      | Default   |
| --------- | ---------------------------------------------------------------- | --------- |
| `--name`  | Session name for the Tmuxinator configuration (required)         | -         |
| `--editor`| Editor to open in the first pane (use `none` to skip)           | `nvim`    |
| `--cp`    | Copy generated file to `~/.tmuxinator/` folder                  | `false`   |
| `--mode`  | Template mode: `default` (3 panes) or `amk` (single pane)       | `default` |

### Examples

```shell
# Generate with default settings
mx-yml-gen --name=myproject

# Generate with vim editor and copy to config folder
mx-yml-gen --name=myproject --editor=vim --cp=true

# Generate without editor, copy to config, use amk mode
mx-yml-gen --name=myproject --editor=none --cp=true --mode=amk
```

The generated YAML file will be placed in the `tmuxinator-yaml-files` folder in the current directory.

You may need to copy the YAML file manually to `~/.tmuxinator`, or use the `--cp=true` option to automate this process.

### Template Modes

- **default**: Creates windows with 3 panes (editor + 2 terminals)
- **amk**: Creates windows with a single pane (simpler layout)

## Batch Generation

For batch generation of YAML files for all projects in a directory, you can use the following shell function:

```bash
mxgen() {
  for file in *; do
    if [ -d "$file" ]; then
      filenamelowercase=$(echo "$file" | tr '[:upper:]' '[:lower:]')
      cd "$file"
      mx-yml-gen --name=${filenamelowercase} --cp=true --mode=amk --editor=none
      cd ..
      echo "$filenamelowercase"
    fi
  done
}
```

## Development

```shell
# Clone the repository
git clone https://github.com/AungMyoKyaw/tmuxinator-yml-gen.git
cd tmuxinator-yml-gen

# Install dependencies
npm install

# Run demo
npm run demo
```

## License

MIT License - see [LICENSE](LICENSE) for details.

## Author

[Aung Myo Kyaw](https://github.com/AungMyoKyaw)
