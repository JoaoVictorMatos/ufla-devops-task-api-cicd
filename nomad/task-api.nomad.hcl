job "task-api" {
  datacenters = ["dc1"]
  type        = "service"

  group "api" {
    count = 1

    # Modo "host" evita a necessidade de plugins CNI (bridge), o que facilita a
    # validação em "nomad agent -dev" numa máquina local sem configuração extra.
    network {
      mode = "host"

      port "http" {
        static = 3000
      }
    }

    service {
      name     = "task-api"
      port     = "http"
      provider = "nomad"

      check {
        type     = "http"
        path     = "/health"
        interval = "10s"
        timeout  = "2s"
      }
    }

    task "task-api" {
      driver = "docker"

      config {
        image        = "task-api:local"
        network_mode = "host"
        ports        = ["http"]
      }

      env {
        PORT = "3000"
      }

      resources {
        cpu    = 200
        memory = 128
      }
    }

    restart {
      attempts = 2
      interval = "5m"
      delay    = "10s"
      mode     = "fail"
    }
  }
}
