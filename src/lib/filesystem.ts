interface FileNode {
  type: 'file';
  name: string;
  size: number;
  permissions: string;
}

interface DirNode {
  type: 'dir';
  name: string;
  permissions: string;
  children: (FileNode | DirNode)[];
}

type FSNode = FileNode | DirNode;

export class FileSystem {
  private root: DirNode;
  private currentPath: string[];
  private homePath: string[];

  constructor() {
    this.root = this.createInitialFileSystem();
    this.homePath = ['home', 'user'];
    this.currentPath = [...this.homePath];
  }

  private createInitialFileSystem(): DirNode {
    return {
      type: 'dir',
      name: '/',
      permissions: '755',
      children: [
        {
          type: 'dir',
          name: 'home',
          permissions: '755',
          children: [
            {
              type: 'dir',
              name: 'user',
              permissions: '755',
              children: [
                { type: 'dir', name: 'Documents', permissions: '755', children: [
                    { type: 'file', name: 'report.docx', size: 12345, permissions: '644' },
                    { type: 'file', name: 'project-plan.txt', size: 2048, permissions: '644' }
                ]},
                { type: 'dir', name: 'Downloads', permissions: '755', children: [] },
                { type: 'dir', name: 'Pictures', permissions: '755', children: [
                    { type: 'file', name: 'vacation.jpg', size: 4500000, permissions: '644' }
                ]},
                { type: 'file', name: '.bash_profile', size: 512, permissions: '644' },
                { type: 'file', name: 'README.md', size: 1024, permissions: '644' }
              ]
            }
          ]
        },
        {
          type: 'dir',
          name: 'etc',
          permissions: '755',
          children: [
            { type: 'file', name: 'hosts', size: 756, permissions: '644' }
          ]
        },
        {
          type: 'dir',
          name: 'var',
          permissions: '755',
          children: [
            { type: 'dir', name: 'log', permissions: '755', children: [] }
          ]
        }
      ]
    };
  }

  private resolvePath(path: string): string[] {
    if (path.startsWith('/')) {
      return path.split('/').filter(p => p);
    }
    const newPath = [...this.currentPath];
    path.split('/').forEach(part => {
      if (part === '..') {
        if (newPath.length > 0) newPath.pop();
      } else if (part !== '.' && part !== '') {
        newPath.push(part);
      }
    });
    return newPath;
  }
  
  private getNode(pathParts: string[]): FSNode | null {
    let currentNode: DirNode = this.root;
    if (pathParts.length === 0) return currentNode;
    for (let i = 0; i < pathParts.length; i++) {
      const part = pathParts[i];
      const found = currentNode.children.find(child => child.name === part);
      if (!found) return null;
      if (found.type === 'file' && i < pathParts.length - 1) return null;
      if (found.type === 'dir') {
        currentNode = found;
      } else {
        return found;
      }
    }
    return currentNode;
  }

  private formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    const mb = kb / 1024;
    return `${mb.toFixed(1)} MB`;
  }

  private formatPermissions(mode: string): string {
      const map: {[key: string]: string} = {
          '0': '---', '1': '--x', '2': '-w-', '3': '-wx',
          '4': 'r--', '5': 'r-x', '6': 'rw-', '7': 'rwx'
      };
      return mode.split('').map(digit => map[digit] || '---').join('');
  }
  
  public getPrompt(): string {
    const pathStr = `/${this.currentPath.join('/')}`;
    const homeStr = `/${this.homePath.join('/')}`;
    const displayPath = pathStr.startsWith(homeStr) ? `~${pathStr.substring(homeStr.length)}` : pathStr;
    return `[user@linux-explorer <span class="text-primary">${displayPath}</span>]$&nbsp;`;
  }
  
  public getWelcomeMessage(): string[] {
    return [
      '<span class="text-accent">Welcome to Linux Console Explorer!</span>',
      'This is a simulation of a C++ file management application.',
      'Type `help` to see the list of available commands.',
      '<br/>'
    ];
  }

  public execute(command: string): string {
    const [cmd, ...args] = command.trim().split(' ').filter(s => s);
    if (!cmd) return "";

    try {
        switch(cmd.toLowerCase()) {
            case 'ls':
                return this.ls(args[0]);
            case 'pwd':
                return `/${this.currentPath.join('/')}`;
            case 'cd':
                return this.cd(args[0] || '');
            case 'home':
                return this.cd(`/${this.homePath.join('/')}`);
            case 'touch':
                return this.touch(args[0]);
            case 'mkdir':
                return this.mkdir(args[0]);
            case 'rm':
                return this.rm(args[0]);
            case 'mv':
                return this.mv(args[0], args[1]);
            case 'cp':
                return this.cp(args[0], args[1]);
            case 'find':
                return this.find(args[0]);
            case 'perm':
                return this.perm(args[0]);
            case 'chmod':
                return this.chmod(args[0], args[1]);
            case 'help':
                return this.help();
            case 'clear':
                // This should be handled by the UI component
                return "clear_screen";
            default:
                return `<span class="text-destructive">Error: Command not found: ${cmd}</span>`;
        }
    } catch (e: any) {
        return `<span class="text-destructive">Error: ${e.message}</span>`;
    }
  }

  private help(): string {
    return [
      '<span class="text-accent">Available Commands:</span>',
      '  <span class="text-primary">ls</span> [path]             - List directory contents',
      '  <span class="text-primary">pwd</span>                     - Print working directory',
      '  <span class="text-primary">cd</span> <directory>          - Change directory',
      '  <span class="text-primary">cd ..</span>                   - Go to parent directory',
      '  <span class="text-primary">home</span>                    - Go to home directory (/home/user)',
      '  <span class="text-primary">touch</span> <filename>        - Create an empty file',
      '  <span class="text-primary">mkdir</span> <dirname>         - Create a new directory',
      '  <span class="text-primary">rm</span> <file|dir>           - Remove a file or directory',
      '  <span class="text-primary">mv</span> <source> <dest>      - Move or rename a file/directory',
      '  <span class="text-primary">cp</span> <source> <dest>      - Copy a file/directory',
      '  <span class="text-primary">find</span> <name>               - Find a file/directory by name',
      '  <span class="text-primary">perm</span> <file|dir>           - Display permissions',
      '  <span class="text-primary">chmod</span> <file|dir> <mode> - Change permissions (e.g., 755)',
      '  <span class="text-primary">help</span>                    - Show this help message',
      '  <span class="text-primary">exit</span>                    - Exit the application'
    ].join('\n');
  }

  private ls(path?: string): string {
    const targetPath = path ? this.resolvePath(path) : this.currentPath;
    const node = this.getNode(targetPath);
    if (!node || node.type !== 'dir') {
        throw new Error(`ls: cannot access '${path || '.'}': No such file or directory`);
    }

    if (node.children.length === 0) return "";
    
    return node.children.map(child => {
      if (child.type === 'dir') {
        return `<span class="text-primary">[DIR]</span>  ${child.name}`;
      } else {
        return `[FILE] ${child.name} (${this.formatSize(child.size)})`;
      }
    }).join('\n');
  }

  private cd(path: string): string {
    if (!path) {
        this.currentPath = [...this.homePath];
        return "";
    }
    if (path === '..') {
        if(this.currentPath.length > 0) this.currentPath.pop();
        return "";
    }

    const targetPath = this.resolvePath(path);
    const node = this.getNode(targetPath);

    if (!node || node.type !== 'dir') {
      throw new Error(`cd: no such file or directory: ${path}`);
    }
    
    this.currentPath = targetPath;
    return "";
  }
  
  private touch(filename: string): string {
      if (!filename) throw new Error("touch: missing file operand");
      const parentNode = this.getNode(this.currentPath) as DirNode;
      const existing = parentNode.children.find(c => c.name === filename);
      if (existing) {
          // just update timestamp in a real fs, here we do nothing
          return "";
      }
      parentNode.children.push({ type: 'file', name: filename, size: 0, permissions: '644'});
      return "";
  }
  
  private mkdir(dirname: string): string {
      if (!dirname) throw new Error("mkdir: missing operand");
      const parentNode = this.getNode(this.currentPath) as DirNode;
      if (parentNode.children.find(c => c.name === dirname)) {
          throw new Error(`mkdir: cannot create directory ‘${dirname}’: File exists`);
      }
      parentNode.children.push({ type: 'dir', name: dirname, permissions: '755', children: []});
      return "";
  }

  private rm(path: string): string {
    if (!path) throw new Error("rm: missing operand");
    const targetPath = this.resolvePath(path);
    if (targetPath.length === 0 || (targetPath.length === 1 && (targetPath[0] === 'home' || targetPath[0] === 'etc' || targetPath[0] === 'var'))) {
        throw new Error("rm: permission denied to delete important system directory");
    }
    const filename = targetPath[targetPath.length - 1];
    const parentPath = targetPath.slice(0, -1);
    const parentNode = this.getNode(parentPath);
    if (!parentNode || parentNode.type !== 'dir') throw new Error(`rm: cannot remove '${path}': No such file or directory`);
    
    const childIndex = parentNode.children.findIndex(c => c.name === filename);
    if (childIndex === -1) throw new Error(`rm: cannot remove '${path}': No such file or directory`);
    
    parentNode.children.splice(childIndex, 1);
    return "";
  }

  private mv(source: string, dest: string): string {
      if (!source || !dest) throw new Error("mv: missing operand");
      const sourcePath = this.resolvePath(source);
      const sourceName = sourcePath[sourcePath.length - 1];
      const sourceParentPath = sourcePath.slice(0, -1);
      const sourceParentNode = this.getNode(sourceParentPath);

      if (!sourceParentNode || sourceParentNode.type !== 'dir') throw new Error(`mv: cannot stat '${source}': No such file or directory`);

      const sourceNodeIndex = sourceParentNode.children.findIndex(c => c.name === sourceName);
      if (sourceNodeIndex === -1) throw new Error(`mv: cannot stat '${source}': No such file or directory`);
      
      const [nodeToMove] = sourceParentNode.children.splice(sourceNodeIndex, 1);
      
      let destPath = this.resolvePath(dest);
      let destNode = this.getNode(destPath);
      
      if (destNode && destNode.type === 'dir') {
          // move into directory
          nodeToMove.name = sourceName;
          destNode.children.push(nodeToMove);
      } else {
          // rename or move to new path
          const destName = destPath[destPath.length-1];
          const destParentPath = destPath.slice(0,-1);
          const destParentNode = this.getNode(destParentPath);
          if (!destParentNode || destParentNode.type !== 'dir') {
              sourceParentNode.children.splice(sourceNodeIndex, 0, nodeToMove); // rollback
              throw new Error(`mv: cannot move '${source}' to '${dest}': No such file or directory`);
          }
          nodeToMove.name = destName;
          destParentNode.children.push(nodeToMove);
      }
      return "";
  }

  private cp(source: string, dest: string): string {
      if (!source || !dest) throw new Error("cp: missing operand");
      const sourcePath = this.resolvePath(source);
      const sourceNode = this.getNode(sourcePath);
      
      if (!sourceNode) throw new Error(`cp: cannot stat '${source}': No such file or directory`);

      const deepCopy = (node: FSNode): FSNode => JSON.parse(JSON.stringify(node));
      const copiedNode = deepCopy(sourceNode);

      let destPath = this.resolvePath(dest);
      let destNode = this.getNode(destPath);

      if (destNode && destNode.type === 'dir') {
          // copy into directory
          destNode.children.push(copiedNode);
      } else {
          // copy and rename
          const destName = destPath[destPath.length - 1];
          const destParentPath = destPath.slice(0, -1);
          const destParentNode = this.getNode(destParentPath);
          if (!destParentNode || destParentNode.type !== 'dir') throw new Error(`cp: cannot copy to '${dest}': No such directory`);
          copiedNode.name = destName;
          destParentNode.children.push(copiedNode);
      }
      return "";
  }

  private find(filename: string): string {
    if (!filename) throw new Error("find: missing filename");
    const results: string[] = [];
    const startingNode = this.getNode(this.currentPath) as DirNode;

    const search = (node: DirNode, currentPath: string[]) => {
        for (const child of node.children) {
            const childPath = [...currentPath, child.name];
            if (child.name.toLowerCase().includes(filename.toLowerCase())) {
                results.push(`/${childPath.join('/')}`);
            }
            if (child.type === 'dir') {
                search(child, childPath);
            }
        }
    };
    
    search(startingNode, this.currentPath);
    return results.length > 0 ? results.join('\n') : `No files or directories found matching "${filename}".`;
  }
  
  private perm(path: string): string {
      if (!path) throw new Error("perm: missing operand");
      const node = this.getNode(this.resolvePath(path));
      if (!node) throw new Error(`perm: cannot access '${path}': No such file or directory`);

      const perms = this.formatPermissions(node.permissions);
      const type = node.type === 'dir' ? 'd' : '-';
      return `${type}${perms}  ${path}`;
  }

  private chmod(path: string, mode: string): string {
      if (!path || !mode) throw new Error("chmod: missing operand");
      if (!/^[0-7]{3}$/.test(mode)) throw new Error(`chmod: invalid mode: ‘${mode}’`);

      const node = this.getNode(this.resolvePath(path));
      if (!node) throw new Error(`chmod: cannot access '${path}': No such file or directory`);

      node.permissions = mode;
      return "";
  }
}
