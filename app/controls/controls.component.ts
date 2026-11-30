import { Component, inject, Signal, computed } from '@angular/core';
import { NgClass, NgStyle } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';

import { EngineService } from '@app/services/engine.service';
import { BoardConfigData } from '@app/models/board-config-data.system';

@Component({
  imports: [MatButtonModule, MatSelectModule, MatFormFieldModule, NgClass, NgStyle],
  selector: 'app-controls',
  styleUrl: './controls.component.scss',
  templateUrl: './controls.component.html',
})
export class ControlsComponent {

  private readonly engineService: EngineService = inject(EngineService)

  protected readonly boardConfigData: Signal<BoardConfigData> = computed(() => this.engineService.boardConfigSignal())

  protected onNewGameClicked(difficulty: string): void {
    this.engineService.onNewGameClicked(difficulty)
  }

}
