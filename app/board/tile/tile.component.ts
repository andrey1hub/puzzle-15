import { Component, input } from '@angular/core';
import { NgStyle } from '@angular/common';

@Component({
  imports: [NgStyle],
  selector: 'app-tile',
  styleUrl: './tile.component.scss',
  templateUrl: './tile.component.html',
})
export class TileComponent {
  public readonly tileValue = input<number>();
  public readonly tileHeight = input<number>();
}
