"use client";

import { useState, useRef, useEffect, KeyboardEvent } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { FileSystem } from "@/lib/filesystem";
import { ScrollArea } from "@/components/ui/scroll-area";

export function ConsoleExplorer() {
  const [history, setHistory] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const fs = useRef<FileSystem | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const [prompt, setPrompt] = useState("");

  useEffect(() => {
    fs.current = new FileSystem();
    setHistory(fs.current.getWelcomeMessage());
    setPrompt(fs.current.getPrompt());
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [history]);

  const handleCommand = () => {
    if (!fs.current) return;

    const command = input.trim();
    const newHistory = [...history, `${prompt}${command}`];

    if (command.toLowerCase() === 'exit') {
        newHistory.push("Goodbye!");
        setInput("");
        setHistory(newHistory);
        // Here you might want to disable input
        return;
    }
    
    const output = fs.current.execute(command);
    
    setHistory([...newHistory, ...output.split('\n')]);
    setPrompt(fs.current.getPrompt());
    setInput("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleCommand();
    }
  };

  return (
    <Card className="w-full max-w-4xl h-[80vh] font-code bg-card text-card-foreground shadow-2xl flex flex-col">
      <div className="flex-shrink-0 p-3 bg-muted/50 border-b flex items-center gap-2">
        <span className="h-3.5 w-3.5 rounded-full bg-red-500"></span>
        <span className="h-3.5 w-3.5 rounded-full bg-yellow-500"></span>
        <span className="h-3.5 w-3.5 rounded-full bg-green-500"></span>
        <p className="text-sm text-center flex-grow text-muted-foreground">Linux Console Explorer</p>
      </div>
      <CardContent
        className="p-4 flex-grow overflow-hidden"
        onClick={() => inputRef.current?.focus()}
      >
        <ScrollArea className="h-full" ref={scrollAreaRef}>
          <div className="h-full">
            {history.map((line, index) => (
              <div key={index} dangerouslySetInnerHTML={{ __html: line }} />
            ))}
            <div className="flex">
              <span className="text-accent">{prompt}</span>
              <div className="relative flex-1">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="bg-transparent border-none outline-none text-foreground w-full pl-2"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck="false"
                />
                 <span className="absolute left-2 top-0">{input}</span>
                 <span className="cursor-blink w-2 h-5 bg-foreground absolute top-0" style={{left: `calc(0.5rem + ${input.length}ch)`}}></span>
              </div>
            </div>
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
