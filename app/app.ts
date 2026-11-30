import { Component, signal, inject, computed, Signal } from '@angular/core';
import { NgStyle } from '@angular/common';
import { RouterOutlet } from '@angular/router';

import { EngineService } from '@app/services/engine.service';
import { ControlsComponent } from '@app/controls/controls.component';
import { BoardConfigData } from '@app/models/board-config-data.system';

@Component({
  imports: [RouterOutlet, ControlsComponent, NgStyle],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {

  private readonly engineService = inject(EngineService)

  protected readonly boardConfigData: Signal<BoardConfigData> = computed(() => this.engineService.boardConfigSignal())
  protected readonly year = signal((new Date()).getFullYear()).asReadonly()

}
