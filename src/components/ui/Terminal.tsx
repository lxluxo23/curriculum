import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { TerminalNeofetchProps, defaultUserInfo, CommandOutput } from '@/types/terminal'
import { CommandProcessor } from '../sections/terminal/CommandProcessor'
import { NeofetchOutput } from '../sections/terminal/NeofetchOutput'
import { useTerminal } from '../../contexts/TerminalContext'
import { useKonamiCode } from '../../hooks/useKonamiCode'
import { useAsciiArt } from '../../contexts/AsciiArtContext'
import RetroWindow from './RetroWindow'
import KonamiModal from './KonamiModal'

const availableCommands = [
    'neofetch', 'help', 'clear', 'cls', 'ls', 'dir', 'pwd', 'cat', 'cv', 'resume',
    'projects', 'contact', 'tree', 'whoami', 'skills', 'experience', 'xp',
    'socials', 'social', 'banner', 'echo', 'date', 'uname', 'play', 'lang',
    'theme', 'home', 'back', 'exit', 'quit', 'music', 'playlist', 'np', 'cd',
]

export default function Terminal({ userInfo = {} }: TerminalNeofetchProps) {
    const [commandHistory, setCommandHistory] = useState<CommandOutput[]>([])
    const [commandHistoryList, setCommandHistoryList] = useState<string[]>([])
    const [historyIndex, setHistoryIndex] = useState(-1)
    const [suggestion, setSuggestion] = useState('')
    const [multipleSuggestions, setMultipleSuggestions] = useState<string[]>([])
    const inputRef = useRef<HTMLInputElement>(null)
    const containerRef = useRef<HTMLDivElement>(null)
    const navigate = useNavigate()
    const { currentCommand, setCurrentCommand } = useTerminal()
    const { isActivated: konamiActivated } = useKonamiCode()
    const { currentArt, setCurrentArt } = useAsciiArt()
    const [showKonamiModal, setShowKonamiModal] = useState(false)

    const info = useMemo(() => ({ ...defaultUserInfo, ...userInfo }), [userInfo])
    const commandProcessor = useMemo(() => new CommandProcessor(info), [info])
    const didRunInitialCommands = useRef(false)
    const fileSystem = commandProcessor['fileSystem']
    const currentPath = commandProcessor['currentPath']

    useEffect(() => {
        if (inputRef.current) inputRef.current.focus()
    }, [])

    const executeCommand = useCallback((cmd: string, forceArtType?: 'cat' | 'roach' | 'donut') => {
        const trimmedCmd = cmd.trim()
        if (!trimmedCmd) return

        setCommandHistoryList(prev => {
            const newHistory = [...prev, trimmedCmd]
            return newHistory.slice(-50)
        })
        setHistoryIndex(-1)

        if (trimmedCmd.toLowerCase() === 'neofetch') {
            setCommandHistory(prev => [...prev, {
                command: cmd,
                output: <NeofetchOutput info={info} artType={forceArtType || currentArt} />,
                isNeofetch: true,
            }])
            return
        }
        const result = commandProcessor.processCommand(cmd)
        if (result === null) {
            setCommandHistory([])
        } else {
            setCommandHistory(prev => [...prev, result])
            if (result.action === 'navigate' && result.path) {
                setTimeout(() => navigate(result.path!), 700)
            }
        }
    }, [info, commandProcessor, navigate, currentArt])

    useEffect(() => {
        if (!didRunInitialCommands.current) {
            executeCommand('neofetch')
            setCurrentCommand('')
            didRunInitialCommands.current = true
        }
    }, [executeCommand, setCurrentCommand])

    useEffect(() => {
        if (containerRef.current) {
            containerRef.current.scrollTop = containerRef.current.scrollHeight
        }
    }, [commandHistory])

    useEffect(() => {
        if (konamiActivated) setShowKonamiModal(true)
    }, [konamiActivated])

    const getSuggestions = (value: string) => {
        const [command, ...args] = value.split(' ')
        if (!value.includes(' ')) {
            const matching = availableCommands.filter(cmd => cmd.startsWith(value.toLowerCase()))
            setMultipleSuggestions(matching.length > 1 ? matching : [])
            if (matching.length === 1) return matching[0].slice(value.length)
            return ''
        }

        if (command.toLowerCase() === 'cat' && args.length <= 1) {
            const currentDir = fileSystem[currentPath as keyof typeof fileSystem]
            if (currentDir) {
                const files = Object.keys(currentDir)
                const partialFile = args[0] || ''
                const matchingFiles = files.filter(f => f.startsWith(partialFile.toLowerCase()))
                setMultipleSuggestions(matchingFiles.length > 1 ? matchingFiles : [])
                if (matchingFiles.length === 1) return matchingFiles[0].slice(partialFile.length)
            }
        }

        if (commandHistoryList.length > 0) {
            const matchingFromHistory = commandHistoryList.filter(cmd => cmd.startsWith(value)).slice(-3)
            if (matchingFromHistory.length > 0) {
                const mostRecent = matchingFromHistory[matchingFromHistory.length - 1]
                if (mostRecent !== value) return mostRecent.slice(value.length)
            }
        }

        setMultipleSuggestions([])
        return ''
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value
        setCurrentCommand(value)
        setSuggestion(getSuggestions(value))
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            const command = currentCommand.trim()
            if (command) {
                executeCommand(command)
                setCurrentCommand('')
                setSuggestion('')
            }
        } else if (e.key === 'Tab') {
            e.preventDefault()
            if (suggestion) {
                setCurrentCommand(currentCommand + suggestion)
                setSuggestion('')
            }
        } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            if (commandHistoryList.length > 0) {
                const newIndex = historyIndex === -1 ? commandHistoryList.length - 1 : Math.max(0, historyIndex - 1)
                setHistoryIndex(newIndex)
                setCurrentCommand(commandHistoryList[newIndex])
                setSuggestion('')
            }
        } else if (e.key === 'ArrowDown') {
            e.preventDefault()
            if (historyIndex >= 0) {
                if (historyIndex === commandHistoryList.length - 1) {
                    setHistoryIndex(-1)
                    setCurrentCommand('')
                } else {
                    const newIndex = historyIndex + 1
                    setHistoryIndex(newIndex)
                    setCurrentCommand(commandHistoryList[newIndex])
                }
                setSuggestion('')
            }
        }
    }

    return (
        <main
            className="relative"
            style={{ padding: 'var(--padding-main-y) var(--padding-main-x)' }}
        >
            <div className="max-w-5xl mx-auto">
                <RetroWindow title="luis@portfolio: ~ bash">
                    <div
                        ref={containerRef}
                        className="font-mono text-sm sm:text-base p-4 sm:p-5
                                   h-[70vh] sm:h-[72vh] xl:h-[75vh]
                                   overflow-y-auto cursor-text"
                        style={{
                            background: 'var(--bg-deep)',
                            color: 'var(--fg)',
                            textShadow: '0 0 2px var(--fg-faint)',
                        }}
                        onClick={() => inputRef.current?.focus()}
                    >
                        {commandHistory.map((entry, index) => (
                            <div key={index} className="mb-3">
                                <div className="text-[var(--amber)] break-all flex gap-2">
                                    <span className="text-[var(--fg)]">luis@portfolio</span>
                                    <span className="text-[var(--fg-darker)]">:</span>
                                    <span className="text-[var(--amber)]">~</span>
                                    <span className="text-[var(--fg-darker)]">$</span>
                                    <span className="text-[var(--fg-bright)]">{entry.command}</span>
                                </div>
                                <div className="break-words text-[var(--fg)] mt-1">
                                    {entry.output}
                                </div>
                            </div>
                        ))}

                        <div className="flex items-center relative gap-2">
                            <span className="text-[var(--fg)]">luis@portfolio</span>
                            <span className="text-[var(--fg-darker)]">:</span>
                            <span className="text-[var(--amber)]">~</span>
                            <span className="text-[var(--fg-darker)]">$</span>
                            <div className="flex-1 relative">
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={currentCommand}
                                    onChange={handleChange}
                                    onKeyDown={handleKeyDown}
                                    className="w-full bg-transparent outline-none text-[var(--fg-bright)] caret-[var(--fg)]"
                                    style={{ fontFamily: 'inherit' }}
                                    autoFocus
                                    spellCheck={false}
                                    autoComplete="off"
                                />
                                {suggestion && (
                                    <span
                                        className="absolute left-0 top-0 pointer-events-none text-[var(--fg-darker)]"
                                        style={{ paddingLeft: `${currentCommand.length}ch` }}
                                    >
                                        {suggestion}
                                    </span>
                                )}
                            </div>
                        </div>

                        {multipleSuggestions.length > 0 && (
                            <div className="mt-3 text-xs text-[var(--fg-darker)]">
                                <p className="mb-1">tab-complete options:</p>
                                <div className="flex flex-wrap gap-1.5">
                                    {multipleSuggestions.map((option, index) => (
                                        <button
                                            key={index}
                                            className="px-2 py-0.5 border border-[var(--border-bright)] text-[var(--fg)] hover:bg-[var(--fg-darker)] hover:text-[var(--bg-deep)]"
                                            onClick={() => {
                                                setCurrentCommand(option)
                                                setMultipleSuggestions([])
                                                inputRef.current?.focus()
                                            }}
                                        >
                                            {option}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </RetroWindow>

                <p className="display-font text-[9px] text-[var(--fg-darker)] text-center mt-3">
                    tip: ↑↓ history · TAB autocomplete · type{' '}
                    <span className="text-[var(--amber)]">help</span> for full command list
                </p>
            </div>

            <KonamiModal
                isOpen={showKonamiModal}
                onClose={() => setShowKonamiModal(false)}
                onSelectArt={(artType) => {
                    setCurrentArt(artType as any)
                    setTimeout(() => {
                        executeCommand('clear')
                        setTimeout(() => executeCommand('neofetch', artType as any), 100)
                    }, 500)
                }}
                currentArt={currentArt}
            />
        </main>
    )
}
