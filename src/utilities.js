import fs from 'fs-extra';
import os from 'os';
import path, { dirname } from 'path';
import yaml from 'js-yaml';
import { cwd } from 'process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * @typedef {Object} CliFlags
 * @property {string} name - Session name for the Tmuxinator configuration
 * @property {string} editor - Editor command to use (e.g., 'nvim', 'vim', 'none')
 * @property {boolean} copy2Config - Whether to copy the generated file to ~/.tmuxinator/
 * @property {string} [mode] - Template mode ('default' or 'amk')
 */

/**
 * @typedef {Object} WindowConfig
 * @property {string} root - Root directory for the window
 * @property {string} layout - Tmux layout specification
 * @property {(string|null)[]} panes - Array of pane commands
 */

/**
 * @typedef {Object} TmuxinatorConfig
 * @property {string} name - Session name
 * @property {Object<string, WindowConfig>[]} windows - Array of window configurations
 */

/**
 * Utility class for generating Tmuxinator YAML configuration files.
 */
class Utilities {
  /**
   * Lists all directories in the current working directory.
   * Excludes the 'tmuxinator-yaml-files' output directory.
   *
   * @returns {string[]} Array of absolute paths to directories
   * @throws {Error} If unable to read the current directory
   */
  static listDir() {
    try {
      const results = fs.readdirSync('./', { withFileTypes: true });
      const filterDir = results
        .filter((x) => {
          return x.isDirectory() && x.name !== 'tmuxinator-yaml-files';
        })
        .map((x) => path.join(cwd(), x.name));

      return filterDir;
    } catch (error) {
      throw new Error(
        `Failed to read directory: ${error.message}`
      );
    }
  }

  /**
   * Loads and returns the template configuration based on the specified mode.
   *
   * @param {string} [mode='default'] - Template mode ('default' or 'amk')
   * @returns {Object} Parsed YAML template as a JavaScript object
   * @throws {Error} If the template file cannot be read or parsed
   */
  static templateJSON(mode = 'default') {
    const templateLocation = path.join(
      __dirname,
      mode === 'amk' ? 'data/template-amk.yml' : 'data/template.yml'
    );

    try {
      const fileContent = fs.readFileSync(templateLocation, 'utf8');
      const doc = yaml.load(fileContent);
      return doc;
    } catch (error) {
      throw new Error(
        `Failed to load template file (${templateLocation}): ${error.message}`
      );
    }
  }

  /**
   * Extracts the window name from a full path string.
   *
   * @param {string} pathstr - Full path to extract name from
   * @returns {string} The last segment of the path
   */
  static windowNameGen(pathstr) {
    return pathstr.split('/').slice(-1)[0];
  }

  /**
   * Writes the YAML content to a file in the tmuxinator-yaml-files directory.
   * Creates the directory if it doesn't exist.
   *
   * @param {string} dumpYAML - YAML content to write
   * @param {string} name - Name for the output file (without extension)
   * @returns {string} Absolute path to the created file
   * @throws {Error} If unable to create directory or write file
   */
  static writeyaml(dumpYAML, name) {
    const outputDir = './tmuxinator-yaml-files';

    try {
      const dirExists = fs.existsSync(outputDir);
      if (!dirExists) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const filePath = path.join(cwd(), outputDir, `${name}.yml`);
      fs.writeFileSync(filePath, dumpYAML, 'utf8');
      return filePath;
    } catch (error) {
      throw new Error(
        `Failed to write YAML file: ${error.message}`
      );
    }
  }

  /**
   * Copies the generated YAML file to the Tmuxinator config folder (~/.tmuxinator/).
   *
   * @param {string} filepath - Path to the source YAML file
   * @param {string} name - Name for the destination file (without extension)
   * @throws {Error} If unable to copy the file
   */
  static copyToConfFolder(filepath, name) {
    const homedir = os.homedir();
    const dest = path.join(homedir, '.tmuxinator', `${name}.yml`);

    try {
      // Ensure the .tmuxinator directory exists
      const tmuxinatorDir = path.join(homedir, '.tmuxinator');
      if (!fs.existsSync(tmuxinatorDir)) {
        fs.mkdirSync(tmuxinatorDir, { recursive: true });
      }

      fs.copySync(filepath, dest, { dereference: true });
      console.log(`Copied to: ${dest}`);
    } catch (error) {
      throw new Error(
        `Failed to copy to config folder: ${error.message}`
      );
    }
  }

  /**
   * Displays a success message with the path to the generated file.
   *
   * @param {string} pathName - Path to display in the message
   */
  static showSuccessMessage(pathName) {
    console.log(`Generated YAML file at:\n => ${pathName}`);
  }

  /**
   * Main function to generate Tmuxinator YAML configuration.
   *
   * @param {CliFlags} cliFlags - Command-line flags from the CLI
   * @throws {Error} If generation fails at any step
   */
  static tmuxinatorYAMLgen(cliFlags) {
    const { name, editor, copy2Config, mode } = cliFlags;

    // Validate required name parameter
    if (!name || typeof name !== 'string' || name.trim() === '') {
      throw new Error('Session name (--name) is required and cannot be empty');
    }

    // Get directory listing
    const dirlist = this.listDir();

    if (dirlist.length === 0) {
      console.warn('Warning: No project directories found in current folder');
    }

    // Load template
    const rawjson = this.templateJSON(mode);
    const windowtemplatejson = rawjson['windows'][0]['window-name'];

    // Determine editor command
    let editorCommand = editor;
    if (editorCommand === 'none') {
      editorCommand = null;
    }

    // Build Tmuxinator configuration
    const tmuxinatorJSON = {
      name: name,
      windows: dirlist.map((dirname) => {
        const windowjson = { ...windowtemplatejson };
        windowjson['root'] = dirname;
        windowjson['panes'][0] = editorCommand;
        const windowName = this.windowNameGen(dirname);

        return {
          [windowName]: windowjson,
        };
      }),
    };

    // Convert to YAML
    const dumpYAML = yaml.dump(tmuxinatorJSON, {
      flowLevel: -1,
      noRefs: true,
      lineWidth: -1,
    });

    // Write YAML file
    const ymlPath = this.writeyaml(dumpYAML, name);
    this.showSuccessMessage(ymlPath);

    // Optionally copy to config folder
    if (copy2Config) {
      this.copyToConfFolder(ymlPath, name);
    }
  }
}

export { Utilities };
