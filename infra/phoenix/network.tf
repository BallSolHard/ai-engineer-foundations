# The network. Two Availability Zones, so Phoenix survives losing one.
#
# These subnets are public, and Phoenix's copies have public addresses. That isn't what you designed last week.
# Private subnets would need NAT gateways or VPC endpoints, and they cost more than everything else here put together.
# For an hour of practice, the security group below does the protecting: only the load balancer can talk to Phoenix.
# For real learners, you'd use the design you drew.

data "aws_availability_zones" "available" {
  state = "available"
}

resource "aws_vpc" "phoenix" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  tags                 = { Name = "phoenix" }
}

resource "aws_subnet" "public" {
  count                   = 2
  vpc_id                  = aws_vpc.phoenix.id
  cidr_block              = "10.0.${count.index}.0/24"
  availability_zone       = data.aws_availability_zones.available.names[count.index]
  map_public_ip_on_launch = true
  tags                    = { Name = "phoenix-public-${count.index + 1}" }
}

resource "aws_internet_gateway" "phoenix" {
  vpc_id = aws_vpc.phoenix.id
}

# This route is what makes the subnets public.
resource "aws_route_table" "public" {
  vpc_id = aws_vpc.phoenix.id

  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.phoenix.id
  }
}

resource "aws_route_table_association" "public" {
  count          = 2
  subnet_id      = aws_subnet.public[count.index].id
  route_table_id = aws_route_table.public.id
}

# Anyone can talk to the load balancer.
resource "aws_security_group" "load_balancer" {
  name        = "phoenix-load-balancer"
  description = "Lets learners in"
  vpc_id      = aws_vpc.phoenix.id

  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# Only the load balancer can talk to Phoenix.
resource "aws_security_group" "app" {
  name        = "phoenix-app"
  description = "Only lets the load balancer in"
  vpc_id      = aws_vpc.phoenix.id

  ingress {
    from_port       = 3000
    to_port         = 3000
    protocol        = "tcp"
    security_groups = [aws_security_group.load_balancer.id]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}
