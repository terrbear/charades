import { WebSocketMessage, GameState } from '@/types/game';

export class GameWebSocket {
  private ws: WebSocket | null = null;
  private roomId: string;
  private deviceType: 'controller' | 'display';
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  
  public onGameStateUpdate: ((gameState: GameState) => void) | null = null;
  public onGameEnd: ((finalScore: number, reason?: string) => void) | null = null;
  public onConnectionChange: ((connected: boolean) => void) | null = null;

  constructor(roomId: string, deviceType: 'controller' | 'display') {
    this.roomId = roomId;
    this.deviceType = deviceType;
  }

  connect(): void {
    try {
      // Use different ports for development and production
      const wsUrl = process.env.NODE_ENV === 'development' 
        ? 'ws://localhost:8080' 
        : `ws://${window.location.hostname}:8080`;
      
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
        this.onConnectionChange?.(true);
        
        // Join room immediately after connection
        this.sendMessage({
          type: 'JOIN_ROOM',
          roomId: this.roomId,
          deviceType: this.deviceType
        });
      };

      this.ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          this.handleMessage(message);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      this.ws.onclose = () => {
        console.log('WebSocket disconnected');
        this.onConnectionChange?.(false);
        this.attemptReconnect();
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.onConnectionChange?.(false);
      };

    } catch (error) {
      console.error('Error creating WebSocket connection:', error);
      this.onConnectionChange?.(false);
    }
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      
      setTimeout(() => {
        this.connect();
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      console.error('Max reconnection attempts reached');
    }
  }

  private handleMessage(message: WebSocketMessage): void {
    switch (message.type) {
      case 'GAME_STATE':
        this.onGameStateUpdate?.(message.payload);
        break;
      
      case 'END_GAME':
        this.onGameEnd?.(message.payload.finalScore, message.payload.reason);
        break;
      
      default:
        console.log('Received message:', message);
    }
  }

  sendMessage(message: WebSocketMessage): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ ...message, roomId: this.roomId }));
    } else {
      console.warn('WebSocket is not connected');
    }
  }

  startGame(categoryId: string): void {
    this.sendMessage({
      type: 'START_GAME',
      payload: { categoryId }
    });
  }

  selectEmoji(emoji: string): void {
    this.sendMessage({
      type: 'EMOJI_SELECTED',
      payload: { emoji }
    });
  }

  deleteEmoji(): void {
    this.sendMessage({
      type: 'EMOJI_DELETED'
    });
  }

  correctAnswer(): void {
    this.sendMessage({
      type: 'CORRECT_ANSWER'
    });
  }

  skipWord(categoryId: string): void {
    this.sendMessage({
      type: 'SKIP_WORD',
      payload: { categoryId }
    });
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}
