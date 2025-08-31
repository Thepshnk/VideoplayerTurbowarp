(function(Scratch) {
    'use strict';

    if (!Scratch.extensions.unsandboxed) {
        throw new Error('Универсальный видеоплеер требует unsandboxed режим.');
    }

    class UniversalVideoPlayer {
        constructor() {
            this.playerContainer = document.createElement('div');
            this.playerContainer.style.position = 'fixed';
            this.playerContainer.style.bottom = '20px';
            this.playerContainer.style.right = '20px';
            this.playerContainer.style.width = '320px';
            this.playerContainer.style.height = '180px';
            this.playerContainer.style.zIndex = '9999';
            this.playerContainer.style.display = 'none';
            this.playerContainer.style.backgroundColor = '#000';
            this.playerContainer.style.borderRadius = '10px';
            this.playerContainer.style.overflow = 'hidden';
            this.playerContainer.style.boxShadow = '0 4px 20px rgba(0,0,0,0.3)';
            
            this.iframe = document.createElement('iframe');
            this.iframe.style.width = '100%';
            this.iframe.style.height = '100%';
            this.iframe.style.border = 'none';
            this.iframe.allowFullscreen = true;
            this.iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
            
            this.playerContainer.appendChild(this.iframe);
            document.body.appendChild(this.playerContainer);

            this.currentPlatform = '';
            this.currentVideoId = '';
            this.isPlaying = false;
        }

        getInfo() {
            return {
                id: 'universalVideoPlayer',
                name: 'Универсальный видеоплеер',
                color1: '#ff0000',
                color2: '#cc0000',
                color3: '#990000',
                blocks: [
                    {
                        opcode: 'loadVideo',
                        blockType: Scratch.BlockType.COMMAND,
                        text: 'загрузить видео с [PLATFORM]: [URL]',
                        arguments: {
                            PLATFORM: {
                                type: Scratch.ArgumentType.STRING,
                                menu: 'platformMenu',
                                defaultValue: 'youtube'
                            },
                            URL: {
                                type: Scratch.ArgumentType.STRING,
                                defaultValue: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
                            }
                        }
                    },
                    {
                        opcode: 'loadVideoById',
                        blockType: Scratch.BlockType.COMMAND,
                        text: 'загрузить по ID: [PLATFORM] ID [VIDEO_ID]',
                        arguments: {
                            PLATFORM: {
                                type: Scratch.ArgumentType.STRING,
                                menu: 'platformMenu',
                                defaultValue: 'youtube'
                            },
                            VIDEO_ID: {
                                type: Scratch.ArgumentType.STRING,
                                defaultValue: 'dQw4w9WgXcQ'
                            }
                        }
                    },
                    {
                        opcode: 'showPlayer',
                        blockType: Scratch.BlockType.COMMAND,
                        text: 'показать плеер'
                    },
                    {
                        opcode: 'hidePlayer',
                        blockType: Scratch.BlockType.COMMAND,
                        text: 'скрыть плеер'
                    },
                    {
                        opcode: 'setPlayerSize',
                        blockType: Scratch.BlockType.COMMAND,
                        text: 'размер плеера: ширина [WIDTH] высота [HEIGHT]',
                        arguments: {
                            WIDTH: {
                                type: Scratch.ArgumentType.NUMBER,
                                defaultValue: 320
                            },
                            HEIGHT: {
                                type: Scratch.ArgumentType.NUMBER,
                                defaultValue: 180
                            }
                        }
                    },
                    {
                        opcode: 'setPlayerPosition',
                        blockType: Scratch.BlockType.COMMAND,
                        text: 'позиция плеера: X [X] Y [Y]',
                        arguments: {
                            X: {
                                type: Scratch.ArgumentType.NUMBER,
                                defaultValue: 20
                            },
                            Y: {
                                type: Scratch.ArgumentType.NUMBER,
                                defaultValue: 20
                            }
                        }
                    },
                    {
                        opcode: 'playVideo',
                        blockType: Scratch.BlockType.COMMAND,
                        text: 'воспроизвести видео'
                    },
                    {
                        opcode: 'pauseVideo',
                        blockType: Scratch.BlockType.COMMAND,
                        text: 'пауза видео'
                    },
                    {
                        opcode: 'stopVideo',
                        blockType: Scratch.BlockType.COMMAND,
                        text: 'остановить видео'
                    },
                    {
                        opcode: 'seekTo',
                        blockType: Scratch.BlockType.COMMAND,
                        text: 'перейти к [SECONDS] секунд',
                        arguments: {
                            SECONDS: {
                                type: Scratch.ArgumentType.NUMBER,
                                defaultValue: 30
                            }
                        }
                    },
                    {
                        opcode: 'setVolume',
                        blockType: Scratch.BlockType.COMMAND,
                        text: 'громкость [VOLUME]%',
                        arguments: {
                            VOLUME: {
                                type: Scratch.ArgumentType.NUMBER,
                                defaultValue: 50
                            }
                        }
                    },
                    {
                        opcode: 'toggleFullscreen',
                        blockType: Scratch.BlockType.COMMAND,
                        text: 'полноэкранный режим'
                    },
                    {
                        opcode: 'getVideoId',
                        blockType: Scratch.BlockType.REPORTER,
                        text: 'ID текущего видео'
                    },
                    {
                        opcode: 'getPlatform',
                        blockType: Scratch.BlockType.REPORTER,
                        text: 'текущая платформа'
                    },
                    {
                        opcode: 'isPlayerVisible',
                        blockType: Scratch.BlockType.BOOLEAN,
                        text: 'плеер виден?'
                    },
                    '---',
                    {
                        opcode: 'createPlaylist',
                        blockType: Scratch.BlockType.COMMAND,
                        text: 'создать плейлист из [VIDEOS]',
                        arguments: {
                            VIDEOS: {
                                type: Scratch.ArgumentType.STRING,
                                defaultValue: 'youtube:dQw4w9WgXcQ,youtube:jNQXAC9IVRw'
                            }
                        }
                    },
                    {
                        opcode: 'playNext',
                        blockType: Scratch.BlockType.COMMAND,
                        text: 'следующее видео'
                    },
                    {
                        opcode: 'playPrevious',
                        blockType: Scratch.BlockType.COMMAND,
                        text: 'предыдущее видео'
                    },
                    {
                        opcode: 'getPlaylistSize',
                        blockType: Scratch.BlockType.REPORTER,
                        text: 'размер плейлиста'
                    },
                    {
                        opcode: 'getCurrentIndex',
                        blockType: Scratch.BlockType.REPORTER,
                        text: 'текущий индекс в плейлисте'
                    }
                ],
                menus: {
                    platformMenu: {
                        items: [
                            'youtube',
                            'rutube',
                            'vkontakte',
                            'dzen',
                            'vk_video',
                            'vimeo',
                            'dailymotion'
                        ]
                    }
                }
            };
        }

        extractVideoId(platform, url) {
            try {
                switch (platform) {
                    case 'youtube':
                        const ytMatch = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
                        return ytMatch ? ytMatch[1] : url;
                    
                    case 'rutube':
                        const ruMatch = url.match(/rutube\.ru\/video\/([a-zA-Z0-9]+)/);
                        return ruMatch ? ruMatch[1] : url;
                    
                    case 'vkontakte':
                    case 'vk_video':
                        const vkMatch = url.match(/vk\.com\/video(-?\d+_\d+)/);
                        return vkMatch ? vkMatch[1] : url;
                    
                    case 'dzen':
                        const dzenMatch = url.match(/dzen\.ru\/video\/([a-zA-Z0-9]+)/);
                        return dzenMatch ? dzenMatch[1] : url;
                    
                    case 'vimeo':
                        const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
                        return vimeoMatch ? vimeoMatch[1] : url;
                    
                    case 'dailymotion':
                        const dmMatch = url.match(/dailymotion\.com\/video\/([a-zA-Z0-9]+)/);
                        return dmMatch ? dmMatch[1] : url;
                    
                    default:
                        return url;
                }
            } catch (error) {
                return url;
            }
        }

        generateEmbedUrl(platform, videoId) {
            switch (platform) {
                case 'youtube':
                    return `https://www.youtube.com/embed/${videoId}?autoplay=0&controls=1`;
                
                case 'rutube':
                    return `https://rutube.ru/play/embed/${videoId}`;
                
                case 'vkontakte':
                case 'vk_video':
                    return `https://vk.com/video_ext.php?oid=${videoId.split('_')[0]}&id=${videoId.split('_')[1]}&hash=${this.generateVKHash()}`;
                
                case 'dzen':
                    return `https://dzen.ru/embed/video/${videoId}?autoplay=0`;
                
                case 'vimeo':
                    return `https://player.vimeo.com/video/${videoId}`;
                
                case 'dailymotion':
                    return `https://www.dailymotion.com/embed/video/${videoId}`;
                
                default:
                    return `https://www.youtube.com/embed/${videoId}`;
            }
        }

        generateVKHash() {
            return Math.random().toString(36).substring(2, 15);
        }

        loadVideo(args) {
            const platform = args.PLATFORM;
            const videoId = this.extractVideoId(platform, args.URL);
            this.currentPlatform = platform;
            this.currentVideoId = videoId;

            const embedUrl = this.generateEmbedUrl(platform, videoId);
            this.iframe.src = embedUrl;
            
            this.playerContainer.style.display = 'block';
            this.isPlaying = false;
        }

        loadVideoById(args) {
            this.currentPlatform = args.PLATFORM;
            this.currentVideoId = args.VIDEO_ID;

            const embedUrl = this.generateEmbedUrl(args.PLATFORM, args.VIDEO_ID);
            this.iframe.src = embedUrl;
            
            this.playerContainer.style.display = 'block';
            this.isPlaying = false;
        }

        showPlayer() {
            this.playerContainer.style.display = 'block';
        }

        hidePlayer() {
            this.playerContainer.style.display = 'none';
        }

        setPlayerSize(args) {
            this.playerContainer.style.width = args.WIDTH + 'px';
            this.playerContainer.style.height = args.HEIGHT + 'px';
        }

        setPlayerPosition(args) {
            this.playerContainer.style.right = args.X + 'px';
            this.playerContainer.style.bottom = args.Y + 'px';
        }

        playVideo() {
            this.isPlaying = true;
            this.postMessageToPlayer('play');
        }

        pauseVideo() {
            this.isPlaying = false;
            this.postMessageToPlayer('pause');
        }

        stopVideo() {
            this.isPlaying = false;
            this.postMessageToPlayer('stop');
        }

        seekTo(args) {
            this.postMessageToPlayer('seekTo', args.SECONDS);
        }

        setVolume(args) {
            this.postMessageToPlayer('setVolume', args.VOLUME);
        }

        toggleFullscreen() {
            if (this.iframe.requestFullscreen) {
                this.iframe.requestFullscreen();
            } else if (this.iframe.webkitRequestFullscreen) {
                this.iframe.webkitRequestFullscreen();
            }
        }

        getVideoId() {
            return this.currentVideoId;
        }

        getPlatform() {
            return this.currentPlatform;
        }

        isPlayerVisible() {
            return this.playerContainer.style.display !== 'none';
        }

        postMessageToPlayer(action, value = null) {
            try {
                const message = {
                    action: action,
                    value: value
                };
                
                this.iframe.contentWindow.postMessage(JSON.stringify(message), '*');
            } catch (error) {
                console.log('Не удалось отправить сообщение плееру');
            }
        }

        // Плейлист функциональность
        createPlaylist(args) {
            this.playlist = args.VIDEOS.split(',').map(item => {
                const parts = item.split(':');
                return {
                    platform: parts[0],
                    videoId: parts[1]
                };
            });
            
            this.currentPlaylistIndex = 0;
            this.loadVideoById({
                PLATFORM: this.playlist[0].platform,
                VIDEO_ID: this.playlist[0].videoId
            });
        }

        playNext() {
            if (!this.playlist || this.playlist.length === 0) return;
            
            this.currentPlaylistIndex = (this.currentPlaylistIndex + 1) % this.playlist.length;
            this.loadVideoById({
                PLATFORM: this.playlist[this.currentPlaylistIndex].platform,
                VIDEO_ID: this.playlist[this.currentPlaylistIndex].videoId
            });
        }

        playPrevious() {
            if (!this.playlist || this.playlist.length === 0) return;
            
            this.currentPlaylistIndex = (this.currentPlaylistIndex - 1 + this.playlist.length) % this.playlist.length;
            this.loadVideoById({
                PLATFORM: this.playlist[this.currentPlaylistIndex].platform,
                VIDEO_ID: this.playlist[this.currentPlaylistIndex].videoId
            });
        }

        getPlaylistSize() {
            return this.playlist ? this.playlist.length : 0;
        }

        getCurrentIndex() {
            return this.currentPlaylistIndex + 1;
        }
    }

    Scratch.extensions.register(new UniversalVideoPlayer());
})(Scratch);
