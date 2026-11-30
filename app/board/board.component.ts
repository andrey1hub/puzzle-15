import { Component, inject, Signal, computed } from '@angular/core';
import { NgStyle, NgClass } from '@angular/common';

import { EngineService } from '@app/services/engine.service';
import { BoardConfigData } from '@app/models/board-config-data.system';
import { TileComponent } from './tile/tile.component';

@Component({
  imports: [NgStyle, NgClass, TileComponent],
  selector: 'app-board',
  styleUrl: './board.component.scss',
  templateUrl: './board.component.html',
})
export class BoardComponent {

  private readonly engineService = inject(EngineService)

  protected readonly boardConfigData: Signal<BoardConfigData> = computed(() => this.engineService.boardConfigSignal())
  protected readonly stack: Signal<Array<number>> = computed(() => this.engineService.stackSignal())
  protected readonly isFinished: Signal<boolean> = computed(() => this.engineService.isFinishedSignal())

  constructor() {
    this.engineService.readyBoard()
  }

  protected onTileClicked(tileIndex: number): void {
    this.engineService.onTileClicked(tileIndex)
  }

  protected getFinishedGamesCount(): number {
    return this.engineService.getFinishedGamesCount()
  }

}
