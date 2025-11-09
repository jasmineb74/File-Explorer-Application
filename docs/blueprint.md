# **App Name**: Linux Console Explorer

## Core Features:

- List Directory Contents: Lists files and directories in the current path, displaying file name, size, and type (directory or file).
- Navigate Directories: Allows users to change directories (cd), go up one level (cd ..), and return to the home directory (home).
- File Manipulation: Enables creation (touch), copying (cp), moving (mv), renaming (mv), and deletion (rm) of files and directories.
- File Search: Recursively searches for files matching a given name within the current directory and its subdirectories.
- Permission Management: Displays file permissions in rwxr-xr-- format (perm) and allows modification of file permissions (chmod).
- Help Command: Displays a list of available commands and their descriptions, aiding user interaction.
- Current Directory Path: Implements 'pwd' command, to display the current working directory.

## Style Guidelines:

- Primary color: Dark shade of purple (#4B0082) to convey stability and power.
- Background color: Very dark gray (#121212) for better readability in a console environment.
- Accent color: Bright yellow (#FFFF00) to highlight important information and commands.
- Use 'Source Code Pro' for all text to ensure readability and maintain a code-centric theme. (monospace)
- Utilize standard console symbols and ASCII characters to represent files and directories, keeping with the terminal environment.
- Employ a clean, structured layout with clear separation of commands and outputs for better usability.
- Implement subtle text-based animations, such as simple progress indicators, to enhance user engagement during file operations.