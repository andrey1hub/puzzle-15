import { Service, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { DOCUMENT } from '@angular/common';
import { auditTime } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';

import { BoardConfigData } from '@app/models/board-config-data.system';
import { DialogComponent } from '@app/dialog/dialog.component';
import { DialogData } from '@app/models/dialog-data.system';

@Service()
export class EngineService {

  private readonly tilesPerRow = 4
  private readonly defaultStack = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0]
  private readonly difficultyOptions: { [key: string]: number } = { easy: 100, medium: 500, difficult: 1000 }
  // For testing purposes, the difficulty options are set to lower values. The original values are commented out.
  // private readonly difficultyOptions: { [key: string]: number } = { easy: 10, medium: 50, difficult: 100 }
  private readonly defaultDifficulty = 'easy'
  private readonly boardMinWidth = 180
  private readonly panelsHeightSum = 85
  private readonly borderFits = 10
  private readonly auditTimeTimer = 250
  private readonly maxFinishedGames = 99999

  private readonly windowRef = (inject(DOCUMENT) as Document).defaultView || window as Window
  private readonly storage: Storage = this.windowRef.localStorage

  private boardConfigProvider = signal<BoardConfigData>(this.getBoardConfig())
  public boardConfigSignal = toSignal(toObservable(this.boardConfigProvider).pipe(auditTime(this.auditTimeTimer)), { initialValue: this.boardConfigProvider() })
  private stackProvider = signal<Array<number>>(this.defaultStack)
  public stackSignal = this.stackProvider.asReadonly()

  private isPaused = false
  private isFinishedProvider = signal(false)
  public isFinishedSignal = this.isFinishedProvider.asReadonly()
  private finishedGames: number = parseInt(this.storage.getItem('finishedGames') || '') || 0
  private readonly dialog = inject(MatDialog)

  constructor() {
    this.windowRef.addEventListener('resize', () => this.boardConfigProvider.set(this.getBoardConfig()))
  }

  private getBoardConfig(): BoardConfigData {
    let wHeight = this.windowRef.innerHeight
    let wWidth = this.windowRef.innerWidth
    let baseDimension = 0
    let difficultyOptions: BoardConfigData['difficultyOptions'] = Object.entries(this.difficultyOptions).map(entry => ({ key: entry[0], value: entry[1] }))

    /**
     * TODO: Research boardWidth stopping to get updates on devices which have height > width
     */
    if (wHeight - this.panelsHeightSum < wWidth) {
      baseDimension = wHeight - this.panelsHeightSum
    } else {
      baseDimension = wWidth
    }

    baseDimension = baseDimension > this.boardMinWidth && baseDimension || this.boardMinWidth

    return {
      boardHeight: baseDimension,
      boardWidth: baseDimension,
      tileHeight: (baseDimension - this.borderFits) / 4 - 6,
      unusedViewportHeight: wHeight - this.panelsHeightSum - wWidth,
      difficultyOptions: difficultyOptions
    }
  }

  private stepIsAvailable(startIndex: number, step: number): boolean {
    let availableSteps = [
      [1, 4],         // 0
      [-1, 1, 4],     // 1
      [-1, 1, 4],     // 2
      [-1, 4],        // 3
      [-4, 1, 4],     // 4
      [-4, -1, 1, 4], // 5
      [-4, -1, 1, 4], // 6
      [-4, -1, 4],    // 7
      [-4, 1, 4],     // 8
      [-4, -1, 1, 4], // 9
      [-4, -1, 1, 4], // 10
      [-4, -1, 4],    // 11
      [-4, 1],        // 12
      [-4, -1, 1],    // 13
      [-4, -1, 1],    // 14
      [-4, -1]        // 15
    ]

    return availableSteps[startIndex].indexOf(step) !== -1
  }

  private getStepByIndexes(startIndex: number, stepIndex: number): number {
    return stepIndex - startIndex
  }

  private getRandomStep(): number {
    let randomNumber = Math.floor(Math.random() * this.tilesPerRow)
    let randomStep = 0

    switch (randomNumber) {
      case 3:
        randomStep = 4
        break
      case 2:
        randomStep = 1
        break
      case 1:
        randomStep = -1
        break
      case 0:
        randomStep = -4
        break
    }

    return randomStep
  }

  private getRandomAvailableStep(startIndex: number): number {
    let randomStep = this.getRandomStep()

    while (!this.stepIsAvailable(startIndex, randomStep)) {
      randomStep = this.getRandomStep()
    }

    return randomStep
  }

  private getRandomAvailableStepIndex(startIndex: number): number {
    return startIndex + this.getRandomAvailableStep(startIndex)
  }

  private generateStack(difficulty?: string): Array<number> {
    let stack = this.defaultStack.map(n => n)
    let i = this.difficultyOptions[this.defaultDifficulty]
    let startIndex: number | undefined
    let stepIndex: number | undefined

    if (difficulty && this.difficultyOptions[difficulty]) {
      i = this.difficultyOptions[difficulty]
    }

    while (i > 0) {
      startIndex = stack.indexOf(0)
      stepIndex = this.getRandomAvailableStepIndex(startIndex)
      stack[startIndex] = stack[stepIndex]
      stack[stepIndex] = 0
      i--
    }

    return stack
  }

  private isGameFinished(stack: Array<number>): boolean {
    if (stack.length && stack[15] !== 0) return false
    return stack.toString() === this.defaultStack.toString()
  }

  public readyBoard(): void {
    this.stackProvider.set(this.generateStack())
  }

  public onTileClicked(tileIndex: number): void {
    if (this.isPaused || this.isFinishedProvider()) return

    let cachedStack = this.stackSignal().map(n => n)
    let startIndex = cachedStack.indexOf(0)
    let step = this.getStepByIndexes(startIndex, tileIndex)
    let stepIsAvailable = this.stepIsAvailable(startIndex, step)
    
    if (stepIsAvailable) {
      cachedStack[startIndex] = cachedStack[tileIndex]
      cachedStack[tileIndex] = 0
      this.stackProvider.set(cachedStack)

      if (this.isGameFinished(this.stackSignal())) {
        this.isFinishedProvider.set(true)

        this.finishedGames = this.finishedGames < this.maxFinishedGames ? this.finishedGames + 1 : 1
        this.storage.setItem('finishedGames', this.finishedGames.toLocaleString())
      }
    }
  }

  public onNewGameClicked(difficulty: string): void {
    this.isPaused = true

    const dialogRef = this.dialog.open<DialogComponent, DialogData, boolean>(DialogComponent, {
      width: this.boardConfigSignal().boardWidth + 'px',
      data: {
        title: 'Start new game',
        text: 'Are you sure you want to start a new game?',
        btnCancel: 'Cancel',
        btnOk: 'Start game'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      this.isPaused = false

      if (result) {
        /**
         * TODO: Write difficulty to storage and read it from storage
         */
        this.stackProvider.set(this.generateStack(difficulty))
        this.isFinishedProvider.set(false)
      }
    });
  }

  public getFinishedGamesCount(): number {
    return this.finishedGames
  }

}
