export default [
  {
    path: '/',
    component: '../layouts/BlankLayout',
    routes: [
      {
        path: '/',
        component: '../layouts/SecurityLayout',
        routes: [
          {
            path: '/',
            component: '../layouts/BasicLayout',
            // authority: ['admin', 'user'],
            routes: [
              {
                path: '/',
                redirect: '/alert/self-healing',
              },
              {
                path: '/alert',
                name: 'Alert Console',
                icon: 'AlertTwoTone',
                routes: [
                  {
                    path: '/alert/self-healing',
                    name: 'Self-healing Alert',
                    component: './alert/self-healing',
                  },
                  {
                    path: '/alert/netops',
                    name: 'NetOps Console',
                    component: './alert/netops',
                  },
                  {
                    path: '/alert/netsec',
                    name: 'NetSec Console',
                    component: './alert/netsec',
                  },
                  {
                    path: '/alert/gp-vpn',
                    name: 'GP VPN Console',
                    component: './alert/gp-vpn',
                  },
                ],
              },
              {
                path: '/automation-center',
                name: 'Automation Center',
                icon: 'BoxPlotTwoTone',
                routes: [
                  {
                    path: 'lb-cert-renewal',
                    name: 'LB Cert Renewal',
                    component: './automation-center/lb-cert-renewal',
                  },
                  {
                    path: 'workflow-dashboard',
                    name: 'Workflow Dashboard',
                    component: './automation-center/workflow-dashboard',
                  },
                ],
              },
              {
                path: '/inventory',
                name: 'Inventory',
                icon: 'ContainerTwoTone',
                routes: [
                  {
                    path: '/inventory/location',
                    name: 'Location',
                    component: './inventory/location',
                  },
                  {
                    path: '/inventory/device',
                    name: 'Device',
                    routes: [
                      {
                        path: '/inventory/device/all',
                        name: 'All',
                        component: './inventory/device/index',
                      },
                      {
                        path: '/inventory/device/network',
                        name: 'Network',
                        routes: [
                          {
                            path: '/inventory/device/network/switch',
                            name: 'Switch',
                            component: './inventory/device/network/Switch',
                          },
                          {
                            path: '/inventory/device/network/router',
                            name: 'Router',
                            component: './inventory/device/network/Router',
                          },
                          {
                            path: '/inventory/device/network/Cyclades',
                            name: 'Cyclades',
                            component: './inventory/device/network/Cyclades',
                          },
                        ],
                      },
                      {
                        path: '/inventory/device/wifi',
                        name: 'WiFi',
                        routes: [
                          {
                            path: '/inventory/device/wifi/airwave-server',
                            name: 'AirwaveServer',
                            component: './inventory/device/wifi/AirwaveServer',
                          },
                          {
                            path: '/inventory/device/wifi/capesensor',
                            name: 'CapeSensor',
                            component: './inventory/device/wifi/CapeSensor',
                          },
                          {
                            path: '/inventory/device/wifi/lwap',
                            name: 'LWAP',
                            component: './inventory/device/wifi/LWAP',
                          },
                          {
                            path: '/inventory/device/wifi/wlc',
                            name: 'WLC',
                            component: './inventory/device/wifi/WLC',
                          },
                        ],
                      },
                      {
                        path: '/inventory/device/firewall',
                        name: 'Firewall',
                        component: './inventory/device/Firewall',
                      },
                      {
                        path: '/inventory/device/loadbalancer',
                        name: 'LoadBalancer',
                        component: './inventory/device/LoadBalancer',
                      },
                      {
                        path: '/inventory/device/zabbix',
                        name: 'Zabbix',
                        component: './inventory/device/ZabbixServer',
                      },
                      {
                        path: '/inventory/device/audio-codes',
                        name: 'AudioCodes',
                        component: './inventory/device/AudioCodes',
                      },
                    ],
                  },
                  {
                    path: '/inventory/module',
                    name: 'Module',
                    component: './inventory/module',
                  },
                  {
                    path: '/inventory/interface',
                    name: 'Interface',
                    component: './inventory/interface',
                  },
                ],
              },
              {
                path: '/toolbox',
                name: 'ToolBox',
                icon: 'ToolTwoTone',
                routes: [
                  {
                    path: '/toolbox/quick-mac-search',
                    name: 'Quick MAC Search',
                    component: './toolbox/quick-mac-search',
                  },
                  {
                    path: '/toolbox/quick-allow-list',
                    name: 'Quick Allow List',
                    component: './toolbox/quick-allow-list',
                  },
                  {
                    path: '/toolbox/endpoint-owner-search',
                    name: 'Endpoint Owner Search',
                    component: './toolbox/endpoint-owner-search',
                  },
                  {
                    path: '/toolbox/port-provisioning',
                    name: 'Port Provisioning',
                    component: './toolbox/port-provisioning',
                  },
                  {
                    path: '/toolbox/ZTO-maintenance',
                    name: 'ZTO Maintenance',
                    component: './toolbox/ZTO-maintenance',
                  },
                  {
                    path: '/toolbox/ZTO-provisioning',
                    name: 'ZTO Provisioning',
                    component: './toolbox/ZTO-provisioning',
                  },
                ],
              },
              {
                path: '/user',
                name: 'User Profile',
                hideInMenu: true,
                component: './user',
              },
              {
                component: './404',
              },
            ],
          },
          {
            component: './404',
          },
        ],
      },
    ],
  },
  {
    component: './404',
  },
];
